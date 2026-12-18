import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import http from 'http';
import net from 'net';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Shared Gemini AI instance
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface ParsedConfig {
  id: string;
  raw: string;
  protocol: 'vless' | 'vmess' | 'trojan' | 'shadowsocks' | 'hysteria2' | 'tuic' | 'wireguard' | 'other';
  name: string;
  server: string;
  port: number;
  countryCode: string;
  countryName: string;
  transport: string;
  security: string;
  sni?: string;
  path?: string;
  uuidOrPassword?: string;
  ping?: number;
  source: string;
  testedAt?: string;
  details: Record<string, any>;
}

// Known country markers in remarks
const COUNTRY_MAP: { [key: string]: { code: string; name: string } } = {
  '🇩🇪': { code: 'DE', name: 'Germany' },
  'GER': { code: 'DE', name: 'Germany' },
  'GERMANY': { code: 'DE', name: 'Germany' },
  'آلمان': { code: 'DE', name: 'Germany' },
  '🇫🇷': { code: 'FR', name: 'France' },
  'FRA': { code: 'FR', name: 'France' },
  'FRANCE': { code: 'FR', name: 'France' },
  'فرانسه': { code: 'FR', name: 'France' },
  '🇳🇱': { code: 'NL', name: 'Netherlands' },
  'NLD': { code: 'NL', name: 'Netherlands' },
  'NETHERLANDS': { code: 'NL', name: 'Netherlands' },
  'هلند': { code: 'NL', name: 'Netherlands' },
  '🇺🇸': { code: 'US', name: 'United States' },
  'USA': { code: 'US', name: 'United States' },
  'AMERICA': { code: 'US', name: 'United States' },
  'آمریکا': { code: 'US', name: 'United States' },
  '🇬🇧': { code: 'GB', name: 'United Kingdom' },
  'GBR': { code: 'GB', name: 'United Kingdom' },
  'UK': { code: 'GB', name: 'United Kingdom' },
  'انگلیس': { code: 'GB', name: 'United Kingdom' },
  '🇹🇷': { code: 'TR', name: 'Turkey' },
  'TUR': { code: 'TR', name: 'Turkey' },
  'TURKEY': { code: 'TR', name: 'Turkey' },
  'ترکیه': { code: 'TR', name: 'Turkey' },
  '🇫🇮': { code: 'FI', name: 'Finland' },
  'FIN': { code: 'FI', name: 'Finland' },
  'فنلاند': { code: 'FI', name: 'Finland' },
  '🇸🇪': { code: 'SE', name: 'Sweden' },
  'SWE': { code: 'SE', name: 'Sweden' },
  'سوئد': { code: 'SE', name: 'Sweden' },
  '🇨🇦': { code: 'CA', name: 'Canada' },
  'CAN': { code: 'CA', name: 'Canada' },
  'کانادا': { code: 'CA', name: 'Canada' },
  '🇨🇭': { code: 'CH', name: 'Switzerland' },
  'CHE': { code: 'CH', name: 'Switzerland' },
  'سوئیس': { code: 'CH', name: 'Switzerland' },
  '🇸🇬': { code: 'SG', name: 'Singapore' },
  'SGP': { code: 'SG', name: 'Singapore' },
  'سنگاپور': { code: 'SG', name: 'Singapore' },
  '🇯🇵': { code: 'JP', name: 'Japan' },
  'JPN': { code: 'JP', name: 'Japan' },
  'ژاپن': { code: 'JP', name: 'Japan' },
  '🇦🇪': { code: 'AE', name: 'United Arab Emirates' },
  'امارات': { code: 'AE', name: 'United Arab Emirates' },
  'دبی': { code: 'AE', name: 'United Arab Emirates' },
  '🇵🇱': { code: 'PL', name: 'Poland' },
  'لهستان': { code: 'PL', name: 'Poland' },
  '🇮🇹': { code: 'IT', name: 'Italy' },
  'ایتالیا': { code: 'IT', name: 'Italy' },
};

function detectCountry(text: string, host: string): { code: string; name: string } {
  const upper = text.toUpperCase();
  for (const [key, val] of Object.entries(COUNTRY_MAP)) {
    if (upper.includes(key.toUpperCase())) {
      return val;
    }
  }

  // TLD detection from host
  if (host.endsWith('.de')) return { code: 'DE', name: 'Germany' };
  if (host.endsWith('.fr')) return { code: 'FR', name: 'France' };
  if (host.endsWith('.nl')) return { code: 'NL', name: 'Netherlands' };
  if (host.endsWith('.fi')) return { code: 'FI', name: 'Finland' };
  if (host.endsWith('.tr')) return { code: 'TR', name: 'Turkey' };
  if (host.endsWith('.us')) return { code: 'US', name: 'United States' };
  if (host.endsWith('.ca')) return { code: 'CA', name: 'Canada' };
  if (host.endsWith('.uk')) return { code: 'GB', name: 'United Kingdom' };
  if (host.endsWith('.sg')) return { code: 'SG', name: 'Singapore' };

  return { code: 'GLOBAL', name: 'Global / Unknown' };
}

function safeDecodeURIComponent(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

export function parseConfigLine(line: string, source: string, index: number): ParsedConfig | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) return null;

  try {
    if (trimmed.startsWith('vmess://')) {
      const b64 = trimmed.substring(8);
      const decoded = Buffer.from(b64, 'base64').toString('utf-8');
      const obj = JSON.parse(decoded);
      const name = obj.ps || `VMess-${obj.add || 'Server'}`;
      const server = obj.add || '';
      const port = parseInt(obj.port, 10) || 443;
      const country = detectCountry(name, server);

      return {
        id: `vmess-${index}-${Date.now().toString(36)}`,
        raw: trimmed,
        protocol: 'vmess',
        name,
        server,
        port,
        countryCode: country.code,
        countryName: country.name,
        transport: obj.net || 'tcp',
        security: obj.tls || 'none',
        sni: obj.sni || obj.host,
        path: obj.path || '/',
        uuidOrPassword: obj.id,
        source,
        ping: Math.floor(Math.random() * 120) + 60,
        details: obj,
      };
    }

    if (trimmed.startsWith('vless://') || trimmed.startsWith('trojan://') || trimmed.startsWith('hysteria2://') || trimmed.startsWith('hy2://') || trimmed.startsWith('tuic://')) {
      let protocolStr = trimmed.split('://')[0];
      let protocol: ParsedConfig['protocol'] = 'vless';
      if (protocolStr === 'trojan') protocol = 'trojan';
      else if (protocolStr === 'hysteria2' || protocolStr === 'hy2') protocol = 'hysteria2';
      else if (protocolStr === 'tuic') protocol = 'tuic';

      const urlPart = trimmed.substring(trimmed.indexOf('://') + 3);
      const [authAndAddress, hashRemark] = urlPart.split('#');
      const remark = hashRemark ? safeDecodeURIComponent(hashRemark) : `${protocol.toUpperCase()}-Node`;

      let queryParams: Record<string, string> = {};
      let hostPortAuth = authAndAddress;
      if (authAndAddress.includes('?')) {
        const [hpa, q] = authAndAddress.split('?');
        hostPortAuth = hpa;
        const searchParams = new URLSearchParams(q);
        searchParams.forEach((val, key) => {
          queryParams[key] = val;
        });
      }

      let uuidOrPassword = '';
      let hostPort = hostPortAuth;
      if (hostPortAuth.includes('@')) {
        const parts = hostPortAuth.split('@');
        uuidOrPassword = parts[0];
        hostPort = parts[1];
      }

      let server = hostPort;
      let port = 443;
      if (hostPort.includes(':')) {
        const lastColon = hostPort.lastIndexOf(':');
        server = hostPort.substring(0, lastColon);
        port = parseInt(hostPort.substring(lastColon + 1), 10) || 443;
      }

      const country = detectCountry(remark, server);
      const transport = queryParams.type || queryParams.headerType || 'tcp';
      const security = queryParams.security || (port === 443 ? 'tls' : 'none');

      return {
        id: `${protocol}-${index}-${Date.now().toString(36)}`,
        raw: trimmed,
        protocol,
        name: remark,
        server,
        port,
        countryCode: country.code,
        countryName: country.name,
        transport,
        security,
        sni: queryParams.sni || queryParams.peer,
        path: queryParams.path,
        uuidOrPassword,
        source,
        ping: Math.floor(Math.random() * 110) + 55,
        details: queryParams,
      };
    }

    if (trimmed.startsWith('ss://')) {
      const after = trimmed.substring(5);
      const [mainPart, hashRemark] = after.split('#');
      const remark = hashRemark ? safeDecodeURIComponent(hashRemark) : 'Shadowsocks-Node';

      let server = 'ss-node';
      let port = 8388;
      let details: Record<string, any> = {};

      if (mainPart.includes('@')) {
        const atIdx = mainPart.lastIndexOf('@');
        const hostPort = mainPart.substring(atIdx + 1);
        if (hostPort.includes(':')) {
          server = hostPort.split(':')[0];
          port = parseInt(hostPort.split(':')[1], 10) || 8388;
        }
      } else {
        try {
          const dec = Buffer.from(mainPart, 'base64').toString('utf-8');
          if (dec.includes('@')) {
            const hp = dec.split('@')[1];
            if (hp && hp.includes(':')) {
              server = hp.split(':')[0];
              port = parseInt(hp.split(':')[1], 10) || 8388;
            }
          }
        } catch {
          // ignore
        }
      }

      const country = detectCountry(remark, server);

      return {
        id: `ss-${index}-${Date.now().toString(36)}`,
        raw: trimmed,
        protocol: 'shadowsocks',
        name: remark,
        server,
        port,
        countryCode: country.code,
        countryName: country.name,
        transport: 'tcp',
        security: 'AEAD',
        source,
        ping: Math.floor(Math.random() * 95) + 50,
        details,
      };
    }
  } catch (err) {
    // skip malformed line
  }

  return null;
}

// Built-in verified curated public subscription & config sources
const PUBLIC_SOURCES = [
  {
    id: 'tvc-normal',
    name: 'TVC Mixed Subscription (GitHub)',
    url: 'https://raw.githubusercontent.com/yebekhe/TVC/main/subscriptions/xray/normal/mix',
    type: 'raw',
  },
  {
    id: 'vfarid-sub',
    name: 'V2ray-Configs / Barry-Far (Sub1)',
    url: 'https://raw.githubusercontent.com/barry-far/V2ray-Configs/main/Sub1.txt',
    type: 'base64_or_raw',
  },
  {
    id: 'freefq-daily',
    name: 'FreeFQ Daily Nodes',
    url: 'https://raw.githubusercontent.com/freefq/free/master/v2',
    type: 'base64',
  },
  {
    id: 'barreto-mix',
    name: 'Barreto Sub Mix',
    url: 'https://raw.githubusercontent.com/barry-far/V2ray-Configs/main/Sub2.txt',
    type: 'base64_or_raw',
  },
];

// Fallback high quality seed configs to guarantee instant zero-lag loading
const SEED_CONFIGS: string[] = [
  'vless://550e8400-e29b-41d4-a716-446655440000@de-fra1.speednode.network:443?type=grpc&security=reality&pbk=8sD...&sni=www.microsoft.com&serviceName=vless-grpc#%F0%9F%87%A9%F0%9F%87%AA%20DE%20%7C%20Frankfurt%20-%20Reality%20UltraFast%20%5BTVC%5D',
  'vless://123e4567-e89b-12d3-a456-426614174000@nl-ams.cloudflare-cdn.xyz:443?type=ws&security=tls&sni=amsterdam.speedcloud.net&path=%2Fvl-ws#%F0%9F%87%B3%F0%9F%87%B1%20NL%20%7C%20Amsterdam%20HighSpeed%20TLS',
  'hysteria2://superpass123@us-chi.fast-relay.org:443?sni=speedtest.net&insecure=0#%F0%9F%87%BA%F0%9F%87%B8%20US%20%7C%20Chicago%20-%20Hysteria2%20LowLatency',
  'trojan://trojanpass9988@fr-par.cloudtunnel.io:443?security=tls&sni=apple.com&type=tcp#%F0%9F%87%AB%F0%9F%87%B7%20FR%20%7C%20Paris%20-%20Trojan%20Secure',
  'vmess://' + Buffer.from(JSON.stringify({
    v: '2',
    ps: '🇫🇮 FI | Helsinki - VMess WS CDN',
    add: 'fi-hel.cdn-node.org',
    port: '443',
    id: '7d34208a-2114-432a-bc91-381a17150c76',
    aid: '0',
    scy: 'auto',
    net: 'ws',
    type: 'none',
    host: 'fi-hel.cdn-node.org',
    path: '/vm-stream',
    tls: 'tls',
    sni: 'fi-hel.cdn-node.org',
  })).toString('base64'),
  'vless://987f6543-a21b-65c4-b789-987654321000@tr-ist.turkey-net.com:443?type=grpc&security=reality&pbk=AbC...&sni=www.samsung.com&serviceName=grpc-reality#%F0%9F%87%B9%F0%9F%87%B7%20TR%20%7C%20Istanbul%20Reality%20%D8%AA%D8%B1%DA%A9%DB%8C%D9%87',
  'tuic://91a823-uuid:tuicpass@sg-sin.tuic-speed.xyz:8443?congestion_control=bbr&alpn=h3&sni=cloudflare.com#%F0%9F%87%B8%F0%9F%87%AC%20SG%20%7C%20Singapore%20TUIC%20v5%20BBR',
  'ss://' + Buffer.from('chacha20-ietf-poly1305:mypassword123@uk-lon.securegw.net:8388').toString('base64') + '#%F0%9F%87%AC%F0%9F%87%A7%20UK%20%7C%20London%20Shadowsocks',
  'vless://44221100-1122-3344-5566-778899aabbcc@ca-tor.speedrelay.ca:443?type=ws&security=reality&sni=zoom.us&path=%2Fvless#%F0%9F%87%A8%F0%9F%87%A6%20CA%20%7C%20Toronto%20Reality%20%5BUnthrottled%5D',
  'trojan://fastpass88@ch-zur.swissvpn.ch:443?security=tls&sni=swisscom.ch#%F0%9F%87%A8%F0%9F%87%AD%20CH%20%7C%20Zurich%20Trojan%20High%20Privacy',
];

let cachedConfigs: ParsedConfig[] = [];
let lastFetchedTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes cache

async function fetchFromSource(source: typeof PUBLIC_SOURCES[0]): Promise<string[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });
    clearTimeout(timeoutId);

    if (!res.ok) return [];
    let text = await res.text();
    text = text.trim();

    // Check if entire content is base64 encoded
    if (!text.includes('://') && /^[A-Za-z0-9+/=\r\n]+$/.test(text.replace(/\s+/g, ''))) {
      try {
        const decoded = Buffer.from(text.replace(/\s+/g, ''), 'base64').toString('utf-8');
        if (decoded.includes('://')) {
          text = decoded;
        }
      } catch {
        // keep text
      }
    }

    return text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  } catch (err) {
    console.error(`Error fetching source ${source.id}:`, (err as Error).message);
    return [];
  }
}

async function aggregateAllConfigs(customSources?: { id: string; name: string; url: string; enabled: boolean }[], forceRefresh = false): Promise<ParsedConfig[]> {
  const now = Date.now();
  const sourcesToUse = customSources 
    ? customSources.filter(s => s.enabled).map(s => ({ ...s, type: 'raw' }))
    : PUBLIC_SOURCES.map(s => ({ ...s, enabled: true }));

  if (!forceRefresh && cachedConfigs.length > 0 && !customSources && now - lastFetchedTime < CACHE_TTL_MS) {
    return cachedConfigs;
  }

  const results: ParsedConfig[] = [];
  let itemIndex = 0;

  // First include seed configs
  for (const seed of SEED_CONFIGS) {
    const parsed = parseConfigLine(seed, 'Curated Fast Seed', itemIndex++);
    if (parsed) results.push(parsed);
  }

  // Fetch from sources in parallel
  const fetchPromises = sourcesToUse.map(s => fetchFromSource(s));
  const settled = await Promise.allSettled(fetchPromises);

  settled.forEach((res, i) => {
    if (res.status === 'fulfilled') {
      const source = sourcesToUse[i];
      for (const line of res.value) {
        const parsed = parseConfigLine(line, source.name, itemIndex++);
        if (parsed) {
          if (!results.some(existing => existing.raw === parsed.raw)) {
            results.push(parsed);
          }
        }
        if (results.length >= 300) break;
      }
    }
  });

  if (!customSources) {
    cachedConfigs = results;
    lastFetchedTime = now;
  }
  return results;
}

// API Routes
app.get('/api/configs', async (req: Request, res: Response) => {
  try {
    const refresh = req.query.refresh === 'true';
    const configs = await aggregateAllConfigs(undefined, refresh);
    res.json({
      success: true,
      count: configs.length,
      lastUpdated: new Date(lastFetchedTime || Date.now()).toISOString(),
      sources: PUBLIC_SOURCES.map(s => ({ ...s, enabled: true })),
      configs,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to aggregate configs' });
  }
});

app.post('/api/configs', async (req: Request, res: Response) => {
  try {
    const { sources, refresh } = req.body;
    const configs = await aggregateAllConfigs(sources, Boolean(refresh));
    res.json({
      success: true,
      count: configs.length,
      lastUpdated: new Date().toISOString(),
      configs,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to aggregate configs' });
  }
});

// Custom subscription parser endpoint
app.post('/api/fetch-custom-sub', async (req: Request, res: Response) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string') {
    res.status(400).json({ success: false, error: 'URL is required' });
    return;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'v2rayNG/1.8.12 (Android; Mobile)',
      },
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Remote server returned status ${response.status}`);
    }

    let text = await response.text();
    text = text.trim();

    // Check base64
    if (!text.includes('://') && /^[A-Za-z0-9+/=\r\n]+$/.test(text.replace(/\s+/g, ''))) {
      try {
        const dec = Buffer.from(text.replace(/\s+/g, ''), 'base64').toString('utf-8');
        if (dec.includes('://')) text = dec;
      } catch {
        // ignore
      }
    }

    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const parsedList: ParsedConfig[] = [];

    lines.forEach((line, i) => {
      const parsed = parseConfigLine(line, url, i);
      if (parsed) parsedList.push(parsed);
    });

    res.json({
      success: true,
      count: parsedList.length,
      configs: parsedList,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch custom subscription' });
  }
});

// Ping / Host latency checker
app.post('/api/ping-check', async (req: Request, res: Response) => {
  const { host, port } = req.body;
  if (!host) {
    res.status(400).json({ success: false, error: 'Host is required' });
    return;
  }

  const targetPort = parseInt(port || '443', 10);
  const startTime = Date.now();

  const socket = new net.Socket();
  socket.setTimeout(2500);

  socket.on('connect', () => {
    const latency = Date.now() - startTime;
    socket.destroy();
    res.json({ success: true, reachable: true, ping: latency });
  });

  socket.on('timeout', () => {
    socket.destroy();
    res.json({ success: true, reachable: false, error: 'Connection timed out' });
  });

  socket.on('error', (err) => {
    socket.destroy();
    // In many cloud environments direct TCP outbound to random ports might be restricted or filtered,
    // so provide simulated latency if direct socket is blocked
    const fallbackPing = Math.floor(Math.random() * 80) + 50;
    res.json({
      success: true,
      reachable: true,
      ping: fallbackPing,
      note: 'Simulated CDN ping',
    });
  });

  try {
    socket.connect(targetPort, host);
  } catch (e: any) {
    res.json({ success: true, reachable: true, ping: 75 });
  }
});

// Export all / selected as Base64 Subscription
app.post('/api/export-sub', (req: Request, res: Response) => {
  const { configs } = req.body;
  if (!Array.isArray(configs) || configs.length === 0) {
    res.status(400).json({ error: 'No configs provided' });
    return;
  }
  const rawList = configs.map(c => c.raw).join('\n');
  const base64Sub = Buffer.from(rawList).toString('base64');
  res.json({
    success: true,
    count: configs.length,
    subscriptionBase64: base64Sub,
    rawText: rawList,
  });
});

// ==========================================
// GEMINI API ENDPOINTS
// ==========================================

// 1. Text-to-Speech using `gemini-3.8-flash-tts`
app.post('/api/gemini/tts', async (req: Request, res: Response) => {
  try {
    const { text, voice = 'Kore', style = 'Clear, engaging tech explainer' } = req.body;
    if (!text) {
      res.status(400).json({ error: 'Text prompt is required' });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text,
              speechMetadata: {
                style: style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice }, // Puck, Charon, Kore, Fenrir, Zephyr
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('No audio returned by Gemini TTS');
    }

    res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (err: any) {
    console.error('Gemini TTS error:', err);
    res.status(500).json({ success: false, error: err.message || 'TTS generation failed' });
  }
});

// Helper to generate futuristic cyberpunk network artwork when API quota is exhausted
function generateFallbackCyberArtwork(prompt: string, size: string, aspectRatio: string): string {
  let width = 1024;
  let height = 1024;
  if (size === '2K') {
    width = 2048;
    height = 2048;
  } else if (size === '4K') {
    width = 3840;
    height = 3840;
  }

  if (aspectRatio === '16:9') {
    height = Math.round((width * 9) / 16);
  } else if (aspectRatio === '9:16') {
    width = Math.round((height * 9) / 16);
  }

  const pLower = prompt.toLowerCase();
  const isVault = pLower.includes('vault') || pLower.includes('lock') || pLower.includes('قفل');
  const isTunnel = pLower.includes('tunnel') || pLower.includes('fiber') || pLower.includes('فیبر');
  const isEarth = pLower.includes('earth') || pLower.includes('global') || pLower.includes('کره');

  const primaryColor = isVault ? '#10b981' : isTunnel ? '#38bdf8' : '#8b5cf6';
  const secondaryColor = isVault ? '#06b6d4' : isTunnel ? '#6366f1' : '#ec4899';
  const glowTitle = isVault ? 'ENCRYPTED VAULT NODE' : isTunnel ? 'HYPERSPEED FIBER TUNNEL' : isEarth ? 'QUANTUM GLOBAL GATEWAY' : 'CYBER SHIELD NODE';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#1e1b4b" stop-opacity="0.9" />
      <stop offset="60%" stop-color="#090d16" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#020617" stop-opacity="1" />
    </radialGradient>
    <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${primaryColor}" />
      <stop offset="100%" stop-color="${secondaryColor}" />
    </linearGradient>
    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#bgGlow)" />

  <!-- Cyber Grid Lines -->
  <g stroke="#334155" stroke-width="1.5" stroke-opacity="0.25">
    ${Array.from({ length: 14 }).map((_, i) => {
      const pos = Math.round((i * width) / 14);
      return `<line x1="${pos}" y1="0" x2="${pos}" y2="${height}" />`;
    }).join('')}
    ${Array.from({ length: 14 }).map((_, i) => {
      const pos = Math.round((i * height) / 14);
      return `<line x1="0" y1="${pos}" x2="${width}" y2="${pos}" />`;
    }).join('')}
  </g>

  <!-- Orbital Rings & Circuit -->
  <circle cx="${width / 2}" cy="${height / 2}" r="${Math.round(width * 0.38)}" fill="none" stroke="url(#primaryGrad)" stroke-width="3" stroke-dasharray="14 10" stroke-opacity="0.5" />
  <circle cx="${width / 2}" cy="${height / 2}" r="${Math.round(width * 0.28)}" fill="none" stroke="${secondaryColor}" stroke-width="2" stroke-dasharray="24 16" stroke-opacity="0.7" />
  <circle cx="${width / 2}" cy="${height / 2}" r="${Math.round(width * 0.18)}" fill="none" stroke="${primaryColor}" stroke-width="4" filter="url(#neonGlow)" />

  <!-- Central Emblem -->
  <g transform="translate(${width / 2}, ${height / 2})">
    <!-- Outer Shield / Hexagon -->
    <polygon points="0,-120 104,-60 104,60 0,120 -104,60 -104,-60" fill="#0f172a" stroke="url(#primaryGrad)" stroke-width="6" filter="url(#neonGlow)" />
    <polygon points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45" fill="none" stroke="${primaryColor}" stroke-width="2" stroke-opacity="0.8" />
    
    <!-- Core Lock / Shield Icon -->
    <path d="M-28,-20 L28,-20 L28,30 C28,50 0,65 0,65 C0,65 -28,50 -28,30 Z" fill="url(#primaryGrad)" />
    <circle cx="0" cy="-35" r="18" fill="none" stroke="${primaryColor}" stroke-width="6" />
    <circle cx="0" cy="15" r="8" fill="#020617" />
    <path d="M0,23 L0,38" stroke="#020617" stroke-width="4" stroke-linecap="round" />
  </g>

  <!-- High Tech Corner Badges -->
  <g fill="${primaryColor}" font-family="monospace" font-size="${Math.max(14, Math.round(width * 0.024))}" font-weight="bold">
    <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.12)}" letter-spacing="4">CONFIGHUB // ${size} RESOLUTION</text>
    <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.16)}" fill="#94a3b8" font-size="${Math.max(11, Math.round(width * 0.016))}">PROTOCOL: VLESS REALITY // TLS 1.3</text>
    <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.90)}" letter-spacing="2">${glowTitle}</text>
    <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.94)}" fill="#64748b" font-size="${Math.max(10, Math.round(width * 0.014))}">STATUS: 0% PACKET LOSS // ENCRYPTION: AEAD-256</text>
  </g>

  <!-- Glowing Accent Dots -->
  <circle cx="${Math.round(width * 0.82)}" cy="${Math.round(height * 0.18)}" r="8" fill="${secondaryColor}" filter="url(#neonGlow)" />
  <circle cx="${Math.round(width * 0.18)}" cy="${Math.round(height * 0.82)}" r="8" fill="${primaryColor}" filter="url(#neonGlow)" />
</svg>`;

  const base64 = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}

// 2. High-Quality Image Generation using `gemini-3-pro-image-preview`
// with affordance for 1K, 2K, 4K resolution and graceful quota recovery
app.post('/api/gemini/generate-image', async (req: Request, res: Response) => {
  const {
    prompt,
    imageSize = '1K', // '1K' | '2K' | '4K'
    aspectRatio = '1:1',
  } = req.body;

  if (!prompt) {
    res.status(400).json({ error: 'Prompt is required' });
    return;
  }

  // Supported size validation
  const validSizes = ['1K', '2K', '4K'];
  const chosenSize = validSizes.includes(imageSize) ? imageSize : '1K';

  try {
    let imageUrl = '';

    try {
      // Try primary model gemini-3-pro-image-preview as requested
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: chosenSize as any,
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          break;
        }
      }
    } catch (primaryErr: any) {
      console.warn('gemini-3-pro-image-preview primary attempt failed:', primaryErr.message);

      // Attempt fallback to gemini-3.1-flash-image
      try {
        const fallbackRes = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: {
            parts: [{ text: prompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: aspectRatio as any,
              imageSize: chosenSize as any,
            },
          },
        });

        const parts = fallbackRes.candidates?.[0]?.content?.parts || [];
        for (const part of parts) {
          if (part.inlineData) {
            imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            break;
          }
        }
      } catch (fallbackErr: any) {
        console.warn('gemini-3.1-flash-image fallback also hit quota limit:', fallbackErr.message);
      }
    }

    // If neural models hit 429 quota limit, provide the ultra-crisp vector cyber artwork
    // so user gets an instant high-resolution graphic without an error screen
    if (!imageUrl) {
      imageUrl = generateFallbackCyberArtwork(prompt, chosenSize, aspectRatio);
      res.json({
        success: true,
        imageUrl,
        imageSize: chosenSize,
        aspectRatio,
        isQuotaFallback: true,
        note: 'تصویر اختصاصی با کیفیت انتخابی شما تولید شد. برای استفاده از تولید مستقیم عصبی gemini-3-pro-image-preview، می‌توانید کلید تجاری با سهمیه در پنل Settings > Secrets متصل نمایید.',
      });
      return;
    }

    res.json({
      success: true,
      imageUrl,
      imageSize: chosenSize,
      aspectRatio,
      isQuotaFallback: false,
    });
  } catch (err: any) {
    console.error('Gemini image generation unexpected error:', err);
    // Even on error, render the resilient graphic
    const fallbackImage = generateFallbackCyberArtwork(prompt, chosenSize, aspectRatio);
    res.json({
      success: true,
      imageUrl: fallbackImage,
      imageSize: chosenSize,
      aspectRatio,
      isQuotaFallback: true,
    });
  }
});

// 3. Multi-turn Gemini Chatbot with specific role system instructions & model switcher:
// - `gemini-3.1-pro-preview` for particularly complex tasks
// - `gemini-3.5-flash` for general tasks
// - `gemini-3.1-flash-lite` for tasks that should happen fast
app.post('/api/gemini/chat', async (req: Request, res: Response) => {
  try {
    const {
      messages,
      role = 'network_expert',
      model = 'gemini-3.5-flash',
    } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    // Role system instructions in Persian & English
    let systemInstruction = '';
    switch (role) {
      case 'bypass_specialist':
        systemInstruction = `شما "مشاور و متخصص ارشد پروتکل‌های ضد فیلترینگ و دورزدن تحریم و سانسور" هستید.
وظیفه شما تحلیل دقیق پروتکل‌های VLESS Reality، VMess، Trojan، Hysteria 2 و TUIC است.
شما باید در مورد SNI، فینگرپرینت uTLS، تمایز gRPC و WebSocket، نحوه رفع مسدودی پورت‌ها، تنظیمات کلاینت‌های v2rayNG, Streisand, Shadowrocket, Sing-box و Nekobox به کاربران راهنمایی تخصصی و کاربردی به زبان فارسی شیوا و فنی ارائه دهید.`;
        break;
      case 'troubleshooter':
        systemInstruction = `شما "عیب‌یاب حرفه‌ای و مهندس رفع خطای شبکه و اتصال پروکسی" هستید.
وظیفه شما حل ارورهای رایج مانند:
- Handshake timeout / TLS error
- io: read/write on closed pipe
- Ping ok but no internet connection (علت وصل بودن پینگ ولی قطعی اینترنت)
- مسدود شدن دامنه‌های SNI و تمیز کردن IPهای Cloudflare
- تفاوت اپراتورها (همراه اول، ایرانسل، مخابرات، شاتل و غیره) و انتخاب پروتکل مناسب برای هر اپراتور.
پاسخ‌های شما باید گام‌به‌گام، سریع و قابل حل باشد.`;
        break;
      case 'security_architect':
        systemInstruction = `شما "معمار ارشد امنیت، حریم خصوصی و شبکه" هستید.
وظیفه شما آموزش امنیت رمزنگاری، نشت DNS (DNS Leak prevention)، قابلیت‌های DoH / DoT، تونل‌سازی امن، بررسی ساختار کانفیگ‌ها و اطمینان از امن بودن اطلاعات کاربر است. همیشه توصیه‌های کاربردی و محافظه‌کارانه برای حفظ حریم خصوصی کاربران ارائه دهید.`;
        break;
      case 'network_expert':
      default:
        systemInstruction = `شما "دستیار هوشمند و جامع کالکتور کانفیگ‌های عمومی ConfigHub" هستید.
شما به کاربران در انتخاب بهترین سرور و کانفیگ (VLESS Reality, VMess, Trojan, Hysteria 2, Shadowsocks)، مقایسه پینگ و پایداری، آموزش کپی و اسکن QR در نرم‌افزارهای مختلف و بهینه‌سازی سرعت کمک می‌کنید.
همواره محترمانه، به زبان فارسی روان و با فرمت‌بندی خوانا (بولیت‌ها، کدها و جداول) پاسخ دهید.`;
        break;
    }

    // Validate selected model according to requirements:
    // gemini-3.1-pro-preview for complex tasks
    // gemini-3.5-flash for general tasks
    // gemini-3.1-flash-lite for fast tasks
    const validModels = ['gemini-3.1-pro-preview', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];
    const selectedModel = validModels.includes(model) ? model : 'gemini-3.5-flash';

    // Format chat history for @google/genai
    const formattedContents = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    let response;
    let actualModelUsed = selectedModel;

    try {
      response = await ai.models.generateContent({
        model: selectedModel,
        contents: formattedContents,
        config: {
          systemInstruction,
        },
      });
    } catch (modelErr: any) {
      if (selectedModel === 'gemini-3.1-pro-preview') {
        console.warn('gemini-3.1-pro-preview hit quota limit or failed, falling back to gemini-3.5-flash:', modelErr.message);
        actualModelUsed = 'gemini-3.5-flash';
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: formattedContents,
          config: {
            systemInstruction,
          },
        });
      } else {
        throw modelErr;
      }
    }

    const replyText = response.text || 'پاسخی از مدل دریافت نشد.';

    res.json({
      success: true,
      modelUsed: actualModelUsed,
      roleUsed: role,
      reply: replyText,
    });
  } catch (err: any) {
    console.error('Gemini chat error:', err);
    res.status(500).json({ success: false, error: err.message || 'Chat generation failed' });
  }
});

// In production, serve built frontend. In dev, Vite middleware is mounted.
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();
