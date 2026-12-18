import React, { useState, useMemo, useEffect } from 'react';
import {
  Globe, Network, Terminal, Zap, FileText, Database, Hash, Key,
  Clock, Lock, Cpu, Code, Shield, HardDrive, Server, Smartphone,
  FileCode, Activity, Check, Copy, RefreshCw, Search, Link2, ArrowLeftRight
} from 'lucide-react';

interface AllToolsDashboardProps {
  initialCategory?: 'all' | 'network' | 'crypto' | 'utils';
}

const HTTP_CODES: Record<string, { label: string; desc: string; group: string }> = {
  '100': { label: 'Continue', desc: 'درخواست اولیه دریافت شد، ادامه دهید', group: 'info' },
  '101': { label: 'Switching Protocols', desc: 'تغییر پروتکل (مثال: ارتقا به WebSocket)', group: 'info' },
  '200': { label: 'OK', desc: 'درخواست با موفقیت انجام شد', group: 'ok' },
  '201': { label: 'Created', desc: 'منبع جدید با موفقیت ساخته شد', group: 'ok' },
  '204': { label: 'No Content', desc: 'موفق بدون بدنه پاسخ', group: 'ok' },
  '301': { label: 'Moved Permanently', desc: 'انتقال دائمی به آدرس جدید', group: 'redir' },
  '302': { label: 'Found', desc: 'ریدایرکت موقت به آدرس دیگر', group: 'redir' },
  '304': { label: 'Not Modified', desc: 'پاسخ از کش معتبر است', group: 'redir' },
  '400': { label: 'Bad Request', desc: 'ساختار درخواست نامعتبر است', group: 'err' },
  '401': { label: 'Unauthorized', desc: 'نیاز به احراز هویت دارد', group: 'err' },
  '403': { label: 'Forbidden', desc: 'دسترسی مسدود یا غیرمجاز است', group: 'err' },
  '404': { label: 'Not Found', desc: 'مسیر یا منبع درخواستی یافت نشد', group: 'err' },
  '408': { label: 'Request Timeout', desc: 'زمان انتظار سرور تمام شد', group: 'err' },
  '429': { label: 'Too Many Requests', desc: 'تعداد درخواست بیش از حد مجاز (Rate Limit)', group: 'err' },
  '500': { label: 'Internal Server Error', desc: 'خطای داخلی سمت سرور', group: 'srv' },
  '502': { label: 'Bad Gateway', desc: 'خطای سرور بالادست یا پروکسی', group: 'srv' },
  '503': { label: 'Service Unavailable', desc: 'سرویس موقتاً در دسترس نیست', group: 'srv' },
  '504': { label: 'Gateway Timeout', desc: 'زمان پاسخ از سرور بالادست به پایان رسید', group: 'srv' },
};

const OUI_PREFIXES: Record<string, string> = {
  '00:1A:2B': 'Ayecom Technology',
  '00:50:56': 'VMware, Inc.',
  '08:00:27': 'Oracle VirtualBox',
  'B8:27:EB': 'Raspberry Pi Foundation',
  'DC:A6:32': 'Raspberry Pi Trading',
  'AC:DE:48': 'Apple, Inc.',
  'F0:18:98': 'Apple, Inc.',
  '3C:22:FB': 'Apple, Inc.',
  '00:1B:63': 'Apple, Inc.',
  '00:0C:29': 'VMware, Inc.',
  '00:15:5D': 'Microsoft Hyper-V',
  '52:54:00': 'QEMU / KVM Virtual NIC',
  '00:1A:11': 'Google, Inc.',
  '00:1E:C2': 'Apple, Inc.',
  '00:17:F2': 'Apple, Inc.',
  '00:00:0C': 'Cisco Systems',
  '00:14:22': 'Dell Inc.',
  '34:97:F6': 'ASUSTek Computer',
  '04:D4:C4': 'ASUSTek Computer',
  'E4:5F:01': 'Raspberry Pi Trading',
  '28:6C:07': 'Xiaomi Communications',
  '64:09:80': 'Xiaomi Communications',
  '00:25:9C': 'Cisco-Linksys',
  'C0:56:27': 'Belkin International',
  'D8:5D:4C': 'TP-Link Corporation',
  '50:C7:BF': 'TP-Link Corporation',
  '18:A6:F7': 'TP-Link Corporation',
  'F4:F2:6D': 'TP-Link Corporation',
  '00:1F:33': 'Netgear',
  '20:E5:2A': 'Netgear',
  '00:1E:58': 'D-Link Corporation',
  '2C:AB:25': 'D-Link Corporation',
  '00:24:D7': 'Intel Corporate',
  'A4:34:D9': 'Intel Corporate',
  '00:16:3E': 'Xensource (Xen Virtual)',
};

const USER_AGENTS: Record<string, { label: string; value: string }> = {
  v2rayng: { label: 'v2rayNG (Android)', value: 'v2rayNG/1.8.23 (Android 14; Mobile)' },
  clash: { label: 'Clash Meta', value: 'clash.meta/1.18.6 (Linux; amd64)' },
  singbox: { label: 'Sing-box', value: 'sing-box/1.9.3 (Windows; amd64)' },
  shadowrocket: { label: 'Shadowrocket (iOS)', value: 'Shadowrocket/2160 CFNetwork/1494.0.7 Darwin/23.4.0' },
  chrome: { label: 'Chrome Desktop', value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36' },
  firefox: { label: 'Firefox Desktop', value: 'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0' },
  iphone: { label: 'Safari iPhone', value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' },
};

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = parseInt(p, 10);
    if (n < 0 || n > 255) return null;
    num = (num << 8) + n;
  }
  return num >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function base64ToUtf8(b64: string): string {
  const bin = atob(b64.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function decodeJwtPart(part: string): string {
  const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
  return JSON.stringify(JSON.parse(base64ToUtf8(padded)), null, 2);
}

function expandIpv6(addr: string): string | null {
  const clean = addr.trim().toLowerCase();
  if (!clean) return null;
  if (clean.split('::').length > 2) return null;
  const halves = clean.split('::');
  let left = halves[0] ? halves[0].split(':') : [];
  let right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  if (halves.length === 1 && left.length !== 8) return null;
  const missing = 8 - (left.length + right.length);
  if (missing < 0) return null;
  const full = halves.length === 2 ? [...left, ...Array(missing).fill('0'), ...right] : left;
  if (full.length !== 8) return null;
  if (!full.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return null;
  return full.map((g) => g.padStart(4, '0')).join(':');
}

function parseProxyLink(link: string): Record<string, string> | { error: string } {
  const raw = link.trim();
  if (!raw) return { error: 'لینکی وارد نشده است' };
  try {
    if (raw.startsWith('vmess://')) {
      const json = JSON.parse(base64ToUtf8(raw.slice(8)));
      return {
        protocol: 'VMess',
        name: String(json.ps || '-'),
        server: String(json.add || '-'),
        port: String(json.port || '-'),
        id: String(json.id || '-'),
        net: String(json.net || 'tcp'),
        tls: String(json.tls || 'none'),
        sni: String(json.sni || json.host || '-'),
      };
    }
    const u = new URL(raw);
    return {
      protocol: u.protocol.replace(':', '').toUpperCase(),
      name: decodeURIComponent(u.hash.replace(/^#/, '')) || '-',
      server: u.hostname || '-',
      port: u.port || (u.protocol === 'https:' ? '443' : '-'),
      id: u.username ? decodeURIComponent(u.username) : '-',
      security: u.searchParams.get('security') || u.searchParams.get('tls') || '-',
      type: u.searchParams.get('type') || '-',
      sni: u.searchParams.get('sni') || u.searchParams.get('host') || '-',
    };
  } catch (e: any) {
    return { error: `فرمت نامعتبر: ${e.message}` };
  }
}

export const AllToolsDashboard: React.FC<AllToolsDashboardProps> = ({ initialCategory = 'all' }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'network' | 'crypto' | 'utils'>(initialCategory);
  const [toolSearch, setToolSearch] = useState('');

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {}
  };

  // 1. GeoIP
  const [ipInput, setIpInput] = useState('8.8.8.8');
  const [geoResult, setGeoResult] = useState<any>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const runGeo = async () => {
    setGeoLoading(true);
    setGeoError(null);
    try {
      const target = ipInput.trim();
      const res = await fetch(`https://ipapi.co/${encodeURIComponent(target)}/json/`);
      const data = await res.json();
      if (data.error) throw new Error(data.reason || 'IP نامعتبر');
      setGeoResult(data);
    } catch (e: any) {
      setGeoError(e.message || 'خطا در استعلام IP');
      setGeoResult(null);
    } finally {
      setGeoLoading(false);
    }
  };

  // 2. CIDR
  const [cidrVal, setCidrVal] = useState('192.168.1.0/24');
  const cidrInfo = useMemo(() => {
    const [ipPart, prefixPart] = cidrVal.trim().split('/');
    const ip = ipToInt(ipPart || '');
    const prefix = prefixPart !== undefined ? parseInt(prefixPart, 10) : NaN;
    if (ip === null || isNaN(prefix) || prefix < 0 || prefix > 32) return null;
    const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    const first = prefix >= 31 ? intToIp(network) : intToIp(network + 1);
    const last = prefix >= 31 ? intToIp(broadcast) : intToIp(broadcast - 1);
    return {
      mask: intToIp(mask),
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      range: `${first} - ${last}`,
      usable: usable.toLocaleString('en-US'),
    };
  }, [cidrVal]);

  // 3. Port Checker
  const [portHost, setPortHost] = useState('1.1.1.1');
  const [portNum, setPortNum] = useState('443');
  const [portStatus, setPortStatus] = useState<string | null>(null);
  const [portLoading, setPortLoading] = useState(false);
  const runPortCheck = async () => {
    setPortLoading(true);
    setPortStatus(null);
    try {
      const res = await fetch('/api/ping-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: portHost.trim(), port: portNum.trim() }),
      });
      const data = await res.json();
      if (data.reachable) {
        setPortStatus(`باز / در دسترس (${data.ping}ms)${data.note ? ' - ' + data.note : ''}`);
      } else {
        setPortStatus(`پاسخی دریافت نشد: ${data.error || 'Timeout'}`);
      }
    } catch {
      setPortStatus('خطا در ارسال درخواست بررسی پورت');
    } finally {
      setPortLoading(false);
    }
  };

  // 4. DNS Lookup (DoH)
  const [dnsDom, setDnsDom] = useState('cloudflare.com');
  const [dnsType, setDnsType] = useState<'A' | 'AAAA' | 'MX' | 'TXT' | 'CNAME'>('A');
  const [dnsRecords, setDnsRecords] = useState<string[]>([]);
  const [dnsLoading, setDnsLoading] = useState(false);
  const runDns = async () => {
    setDnsLoading(true);
    setDnsRecords([]);
    try {
      const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(dnsDom.trim())}&type=${dnsType}`);
      const data = await res.json();
      const answers = (data.Answer || []).map((a: any) => `${a.data} (TTL ${a.TTL})`);
      setDnsRecords(answers.length ? answers : ['رکوردی یافت نشد']);
    } catch {
      setDnsRecords(['خطا در ارتباط با DNS-over-HTTPS']);
    } finally {
      setDnsLoading(false);
    }
  };

  // 5. Codec
  const [codecTxt, setCodecTxt] = useState('vless://uuid@server:443#Node');
  const [codecMode, setCodecMode] = useState<'b64-en' | 'b64-de' | 'url-en' | 'url-de'>('b64-en');
  const codecRes = useMemo(() => {
    try {
      if (codecMode === 'b64-en') return utf8ToBase64(codecTxt);
      if (codecMode === 'b64-de') return base64ToUtf8(codecTxt);
      if (codecMode === 'url-en') return encodeURIComponent(codecTxt);
      return decodeURIComponent(codecTxt);
    } catch (e: any) {
      return `خطا: ${e.message}`;
    }
  }, [codecTxt, codecMode]);

  // 6. JSON Formatter
  const [jsonTxt, setJsonTxt] = useState('{"server":"de1.example.com","port":443,"tls":true}');
  const [jsonRes, setJsonRes] = useState('');
  const [jsonErr, setJsonErr] = useState(false);

  // 7. UUID
  const [uuidStr, setUuidStr] = useState(() => crypto.randomUUID());

  // 8. JWT Decoder
  const [jwtStr, setJwtStr] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkNvbmZpZ0h1YiIsImlhdCI6MTcxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c');
  const jwtDecoded = useMemo(() => {
    const parts = jwtStr.trim().split('.');
    if (parts.length < 2) return { error: 'ساختار JWT نامعتبر است' };
    try {
      return { header: decodeJwtPart(parts[0]), payload: decodeJwtPart(parts[1]) };
    } catch (e: any) {
      return { error: `خطا در رمزگشایی: ${e.message}` };
    }
  }, [jwtStr]);

  // 9. Timestamp
  const [tsVal, setTsVal] = useState(() => Math.floor(Date.now() / 1000).toString());
  const tsDate = useMemo(() => {
    const n = Number(tsVal);
    if (!Number.isFinite(n)) return null;
    const ms = Math.abs(n) > 1e12 ? n : n * 1000;
    const d = new Date(ms);
    if (isNaN(d.getTime())) return null;
    return { fa: d.toLocaleString('fa-IR'), iso: d.toISOString() };
  }, [tsVal]);

  // 10. Password Strength
  const [passVal, setPassVal] = useState('P@ssw0rd2026!');
  const passStats = useMemo(() => {
    const s = passVal;
    let pool = 0;
    if (/[a-z]/.test(s)) pool += 26;
    if (/[A-Z]/.test(s)) pool += 26;
    if (/\d/.test(s)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(s)) pool += 32;
    const entropy = pool > 0 ? Math.round(s.length * Math.log2(pool)) : 0;
    const level = entropy < 28 ? 'ضعیف' : entropy < 50 ? 'متوسط' : entropy < 75 ? 'قوی' : 'بسیار قوی';
    const color = entropy < 28 ? 'text-rose-400' : entropy < 50 ? 'text-amber-400' : 'text-emerald-400';
    return { entropy, level, color, pct: Math.min(100, Math.round((entropy / 90) * 100)) };
  }, [passVal]);

  // 11. URL Parser
  const [urlStr, setUrlStr] = useState('https://example.com:8443/api/v1?active=true#node');
  const parsedUrl = useMemo(() => {
    try {
      const u = new URL(urlStr.trim());
      return {
        protocol: u.protocol,
        host: u.hostname,
        port: u.port || (u.protocol === 'https:' ? '443' : '80'),
        path: u.pathname,
        query: u.search || '-',
        hash: u.hash || '-',
      };
    } catch {
      return null;
    }
  }, [urlStr]);

  // 12. Regex Tester
  const [regPat, setRegPat] = useState('vless://[^\\s]+');
  const [regTxt, setRegTxt] = useState('node1: vless://uuid@de.example.com:443 node2: vmess://abc');
  const regMatches = useMemo(() => {
    if (!regPat) return { error: null, items: [] as string[] };
    try {
      const re = new RegExp(regPat, 'g');
      return { error: null, items: regTxt.match(re) || [] };
    } catch (e: any) {
      return { error: e.message, items: [] as string[] };
    }
  }, [regPat, regTxt]);

  // 13. Crypto Hash (Web Crypto)
  const [hashTxt, setHashTxt] = useState('ConfigHub');
  const [hashAlgo, setHashAlgo] = useState<'SHA-256' | 'SHA-512' | 'SHA-1'>('SHA-256');
  const [hashOut, setHashOut] = useState('');
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const buf = await crypto.subtle.digest(hashAlgo, new TextEncoder().encode(hashTxt));
        const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
        if (active) setHashOut(hex);
      } catch {
        if (active) setHashOut('پشتیبانی نمی‌شود');
      }
    })();
    return () => { active = false; };
  }, [hashTxt, hashAlgo]);

  // 14. IPv4 Converter
  const [ipConv, setIpConv] = useState('192.168.1.1');
  const ipConvInfo = useMemo(() => {
    const n = ipToInt(ipConv);
    if (n === null) return null;
    const parts = ipConv.trim().split('.').map((p) => parseInt(p, 10));
    return {
      binary: parts.map((p) => p.toString(2).padStart(8, '0')).join('.'),
      hex: '0x' + n.toString(16).toUpperCase().padStart(8, '0'),
      decimal: n.toString(10),
    };
  }, [ipConv]);

  // 15. MAC Lookup
  const [macVal, setMacVal] = useState('00:1A:2B:3C:4D:5E');
  const macInfo = useMemo(() => {
    const hex = macVal.replace(/[^0-9a-fA-F]/g, '').toUpperCase();
    if (hex.length !== 12) return null;
    const groups = hex.match(/.{2}/g)!;
    const colon = groups.join(':');
    const prefix = groups.slice(0, 3).join(':');
    const firstByte = parseInt(groups[0], 16);
    return {
      colon,
      dash: groups.join('-'),
      vendor: OUI_PREFIXES[prefix] || 'ثبت‌نشده در جدول آفلاین',
      type: firstByte & 1 ? 'Multicast' : 'Unicast',
    };
  }, [macVal]);

  // 16. User Agent
  const [uaKey, setUaKey] = useState('v2rayng');

  // 17. HTTP Status Code
  const [httpQuery, setHttpQuery] = useState('403');
  const matchedCodes = useMemo(() => {
    const q = httpQuery.trim().toLowerCase();
    return Object.entries(HTTP_CODES)
      .filter(([code, info]) => !q || code.includes(q) || info.label.toLowerCase().includes(q) || info.desc.includes(q))
      .slice(0, 4);
  }, [httpQuery]);

  // 18. Bandwidth / Download Calculator
  const [fileMb, setFileMb] = useState(500);
  const [speedMbps, setSpeedMbps] = useState(50);
  const dlInfo = useMemo(() => {
    if (speedMbps <= 0 || fileMb < 0) return 'ورودی نامعتبر';
    const sec = (fileMb * 8) / speedMbps;
    const mbs = (speedMbps / 8).toFixed(1);
    if (sec < 60) return `${sec.toFixed(1)} ثانیه (${mbs} MB/s)`;
    if (sec < 3600) return `${(sec / 60).toFixed(1)} دقیقه (${mbs} MB/s)`;
    return `${(sec / 3600).toFixed(2)} ساعت (${mbs} MB/s)`;
  }, [fileMb, speedMbps]);

  // 19. TCP Ping
  const [pingHost, setPingHost] = useState('8.8.8.8');
  const [pingPort, setPingPort] = useState('443');
  const [pingRes, setPingRes] = useState<string | null>(null);
  const [pingLoading, setPingLoading] = useState(false);
  const runTcpPing = async () => {
    setPingLoading(true);
    try {
      const res = await fetch('/api/ping-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: pingHost.trim(), port: pingPort.trim() }),
      });
      const data = await res.json();
      setPingRes(data.reachable ? `پینگ: ${data.ping}ms${data.note ? ' (' + data.note + ')' : ''}` : 'عدم پاسخ (Timeout)');
    } catch {
      setPingRes('خطا در اتصال به سرویس پینگ');
    } finally {
      setPingLoading(false);
    }
  };

  // 20. Persistent Scratchpad
  const [mdNote, setMdNote] = useState(() => {
    try {
      return localStorage.getItem('confighub_net_note') || '# یادداشت شبکه\n- سرورهای آلمان پینگ خوبی دارند.';
    } catch {
      return '# یادداشت شبکه';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('confighub_net_note', mdNote);
    } catch {}
  }, [mdNote]);

  // 21. IPv6 Validator & Expander
  const [ipv6Val, setIpv6Val] = useState('2001:db8::1');
  const ipv6Expanded = useMemo(() => expandIpv6(ipv6Val), [ipv6Val]);

  // 22. Edge Health Check
  const [edgeStat, setEdgeStat] = useState<string>(navigator.onLine ? 'آماده بررسی اتصال' : 'آفلاین');
  const [edgeLoading, setEdgeLoading] = useState(false);
  const checkEdge = async () => {
    setEdgeLoading(true);
    const start = performance.now();
    try {
      await fetch('/favicon.ico', { method: 'HEAD', cache: 'no-store' });
      const ms = Math.round(performance.now() - start);
      const conn: any = (navigator as any).connection;
      const extra = conn?.effectiveType ? ` | شبکه: ${conn.effectiveType}` : '';
      setEdgeStat(`آنلاین • پاسخ: ${ms}ms${extra}`);
    } catch {
      setEdgeStat('عدم دسترسی به سرور');
    } finally {
      setEdgeLoading(false);
    }
  };

  // 23. Proxy Link Parser
  const [proxyLink, setProxyLink] = useState('vless://550e8400-e29b-41d4-a716-446655440000@de.example.com:443?type=ws&security=tls&sni=cdn.example.com#DE-Fast');
  const proxyParsed = useMemo(() => parseProxyLink(proxyLink), [proxyLink]);

  // 24. Data Unit Converter
  const [dataVal, setDataVal] = useState(1024);
  const [dataUnit, setDataUnit] = useState<'B' | 'KB' | 'MB' | 'GB' | 'TB'>('MB');
  const dataConverted = useMemo(() => {
    const pow: Record<string, number> = { B: 0, KB: 1, MB: 2, GB: 3, TB: 4 };
    const bytes = dataVal * Math.pow(1024, pow[dataUnit]);
    return {
      KB: (bytes / 1024).toLocaleString('en-US', { maximumFractionDigits: 2 }),
      MB: (bytes / 1024 ** 2).toLocaleString('en-US', { maximumFractionDigits: 3 }),
      GB: (bytes / 1024 ** 3).toLocaleString('en-US', { maximumFractionDigits: 4 }),
      TB: (bytes / 1024 ** 4).toLocaleString('en-US', { maximumFractionDigits: 5 }),
    };
  }, [dataVal, dataUnit]);

  const cards = [
    {
      id: 'geoip', cat: 'network', title: '۱. استعلام IP و ASN', tag: 'GeoIP', accent: 'cyan', icon: Globe, keywords: 'ip geo asn isp country',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={ipInput} onChange={(e) => setIpInput(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" placeholder="8.8.8.8" />
            <button onClick={runGeo} disabled={geoLoading} className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold">{geoLoading ? '...' : 'بررسی'}</button>
          </div>
          {geoError && <div className="text-[11px] text-rose-400">{geoError}</div>}
          {geoResult && (
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 font-mono space-y-1" dir="ltr">
              <div>{geoResult.ip} — {geoResult.country_name} ({geoResult.city})</div>
              <div className="text-cyan-300 truncate">{geoResult.org} {geoResult.asn ? `• ${geoResult.asn}` : ''}</div>
            </div>
          )}
        </>
      ),
    },
    {
      id: 'cidr', cat: 'network', title: '۲. محاسبه‌گر CIDR و سابنت', tag: 'Subnet', accent: 'cyan', icon: Network, keywords: 'cidr subnet mask broadcast',
      body: (
        <>
          <input type="text" value={cidrVal} onChange={(e) => setCidrVal(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 font-mono space-y-0.5" dir="ltr">
            {cidrInfo ? (
              <>
                <div>Mask: {cidrInfo.mask} | Hosts: {cidrInfo.usable}</div>
                <div className="text-cyan-300">Net: {cidrInfo.network} | Bcast: {cidrInfo.broadcast}</div>
                <div className="text-emerald-400 text-[10px]">{cidrInfo.range}</div>
              </>
            ) : <span className="text-rose-400">فرمت CIDR نامعتبر</span>}
          </div>
        </>
      ),
    },
    {
      id: 'port', cat: 'network', title: '۳. بررسی پورت سرور', tag: 'Port', accent: 'cyan', icon: Terminal, keywords: 'port scan tcp open',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={portHost} onChange={(e) => setPortHost(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <input type="text" value={portNum} onChange={(e) => setPortNum(e.target.value)} className="w-20 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          </div>
          <button onClick={runPortCheck} disabled={portLoading} className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold">{portLoading ? 'در حال تست...' : 'تست پورت'}</button>
          {portStatus && <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[11px] text-emerald-400">{portStatus}</div>}
        </>
      ),
    },
    {
      id: 'dns', cat: 'network', title: '۴. استعلام زنده DNS (DoH)', tag: 'DNS', accent: 'cyan', icon: Zap, keywords: 'dns a aaaa mx txt cname lookup',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={dnsDom} onChange={(e) => setDnsDom(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <select value={dnsType} onChange={(e) => setDnsType(e.target.value as any)} className="bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white outline-none font-mono">
              {['A', 'AAAA', 'MX', 'TXT', 'CNAME'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button onClick={runDns} disabled={dnsLoading} className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold">{dnsLoading ? '...' : 'جستجو'}</button>
          </div>
          {dnsRecords.length > 0 && (
            <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] text-cyan-300 font-mono space-y-1 max-h-20 overflow-y-auto" dir="ltr">
              {dnsRecords.map((r, i) => <div key={i} className="truncate">{r}</div>)}
            </div>
          )}
        </>
      ),
    },
    {
      id: 'codec', cat: 'crypto', title: '۵. Base64 / URL Codec', tag: 'Codec', accent: 'indigo', icon: FileText, keywords: 'base64 url encode decode',
      body: (
        <>
          <select value={codecMode} onChange={(e) => setCodecMode(e.target.value as any)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none">
            <option value="b64-en">Base64 Encode</option>
            <option value="b64-de">Base64 Decode</option>
            <option value="url-en">URL Encode</option>
            <option value="url-de">URL Decode</option>
          </select>
          <input type="text" value={codecTxt} onChange={(e) => setCodecTxt(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[11px] text-indigo-300 font-mono flex items-center justify-between gap-2" dir="ltr">
            <span className="truncate">{codecRes}</span>
            <button onClick={() => copy(codecRes, 'codec')} className="shrink-0 text-slate-400 hover:text-white">{copiedId === 'codec' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
          </div>
        </>
      ),
    },
    {
      id: 'json', cat: 'crypto', title: '۶. زیباساز و اعتبارسنج JSON', tag: 'JSON', accent: 'indigo', icon: Database, keywords: 'json format minify validate',
      body: (
        <>
          <textarea rows={2} value={jsonTxt} onChange={(e) => setJsonTxt(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="flex gap-2">
            <button onClick={() => { try { setJsonErr(false); setJsonRes(JSON.stringify(JSON.parse(jsonTxt), null, 2)); } catch (e: any) { setJsonErr(true); setJsonRes(e.message); } }} className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold">فرمت</button>
            <button onClick={() => { try { setJsonErr(false); setJsonRes(JSON.stringify(JSON.parse(jsonTxt))); } catch (e: any) { setJsonErr(true); setJsonRes(e.message); } }} className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold">فشرده‌سازی</button>
          </div>
          {jsonRes && <pre className={`bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] max-h-24 overflow-auto ${jsonErr ? 'text-rose-400' : 'text-emerald-300'}`} dir="ltr">{jsonRes}</pre>}
        </>
      ),
    },
    {
      id: 'uuid', cat: 'crypto', title: '۷. تولیدکننده UUID v4', tag: 'UUID', accent: 'indigo', icon: Hash, keywords: 'uuid guid v4 generate',
      body: (
        <>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-indigo-300 flex items-center justify-between gap-2" dir="ltr">
            <span className="truncate">{uuidStr}</span>
            <button onClick={() => copy(uuidStr, 'uuid')} className="shrink-0 text-slate-400 hover:text-white">{copiedId === 'uuid' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
          </div>
          <button onClick={() => setUuidStr(crypto.randomUUID())} className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold">تولید شناسه جدید</button>
        </>
      ),
    },
    {
      id: 'jwt', cat: 'crypto', title: '۸. رمزگشای توکن JWT', tag: 'JWT', accent: 'indigo', icon: Key, keywords: 'jwt token decode payload header',
      body: (
        <>
          <input type="text" value={jwtStr} onChange={(e) => setJwtStr(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] font-mono max-h-24 overflow-auto" dir="ltr">
            {'error' in jwtDecoded ? <span className="text-rose-400">{jwtDecoded.error}</span> : <pre className="text-cyan-300 whitespace-pre-wrap">{jwtDecoded.payload}</pre>}
          </div>
        </>
      ),
    },
    {
      id: 'timestamp', cat: 'utils', title: '۹. مبدل Unix Timestamp', tag: 'Time', accent: 'emerald', icon: Clock, keywords: 'unix timestamp epoch date',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={tsVal} onChange={(e) => setTsVal(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <button onClick={() => setTsVal(Math.floor(Date.now() / 1000).toString())} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold">الان</button>
          </div>
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-0.5">
            {tsDate ? <><div>{tsDate.fa}</div><div className="font-mono text-[10px] text-emerald-400" dir="ltr">{tsDate.iso}</div></> : <span className="text-rose-400">عدد نامعتبر</span>}
          </div>
        </>
      ),
    },
    {
      id: 'password', cat: 'utils', title: '۱۰. تحلیلگر قدرت رمز عبور', tag: 'Security', accent: 'emerald', icon: Lock, keywords: 'password strength entropy generator',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={passVal} onChange={(e) => setPassVal(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <button onClick={() => { const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*'; const arr = new Uint32Array(16); crypto.getRandomValues(arr); setPassVal(Array.from(arr, (n) => chars[n % chars.length]).join('')); }} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold">ساخت</button>
          </div>
          <div className="space-y-1.5">
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-400 transition-all" style={{ width: `${passStats.pct}%` }} /></div>
            <div className={`text-[11px] font-bold ${passStats.color}`}>{passStats.level} — انتروپی: {passStats.entropy} بیت</div>
          </div>
        </>
      ),
    },
    {
      id: 'url', cat: 'utils', title: '۱۱. پارسر پیشرفته URL', tag: 'Parser', accent: 'emerald', icon: Cpu, keywords: 'url parser query path host port',
      body: (
        <>
          <input type="text" value={urlStr} onChange={(e) => setUrlStr(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] text-cyan-300 font-mono space-y-0.5" dir="ltr">
            {parsedUrl ? (
              <>
                <div>{parsedUrl.protocol}//{parsedUrl.host}:{parsedUrl.port}</div>
                <div className="text-slate-300 truncate">Path: {parsedUrl.path} | Q: {parsedUrl.query}</div>
              </>
            ) : <span className="text-rose-400">آدرس URL نامعتبر</span>}
          </div>
        </>
      ),
    },
    {
      id: 'regex', cat: 'utils', title: '۱۲. تست‌کننده Regex', tag: 'Regex', accent: 'emerald', icon: Code, keywords: 'regex regexp match pattern',
      body: (
        <>
          <input type="text" value={regPat} onChange={(e) => setRegPat(e.target.value)} placeholder="الگو" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <input type="text" value={regTxt} onChange={(e) => setRegTxt(e.target.value)} placeholder="متن نمونه" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] font-mono truncate" dir="ltr">
            {regMatches.error ? <span className="text-rose-400">{regMatches.error}</span> : regMatches.items.length ? <span className="text-emerald-400">{regMatches.items.length} match: {regMatches.items.join(' , ')}</span> : <span className="text-slate-400">مطابقتی یافت نشد</span>}
          </div>
        </>
      ),
    },
    {
      id: 'hash', cat: 'crypto', title: '۱۳. تولیدکننده هش (SHA)', tag: 'Hash', accent: 'indigo', icon: Shield, keywords: 'hash sha256 sha512 sha1 crypto',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={hashTxt} onChange={(e) => setHashTxt(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <select value={hashAlgo} onChange={(e) => setHashAlgo(e.target.value as any)} className="bg-slate-950 border border-slate-700 rounded-xl px-2 text-xs text-white font-mono">
              <option value="SHA-256">SHA-256</option>
              <option value="SHA-512">SHA-512</option>
              <option value="SHA-1">SHA-1</option>
            </select>
          </div>
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] text-indigo-300 font-mono flex items-center justify-between gap-2" dir="ltr">
            <span className="truncate">{hashOut}</span>
            <button onClick={() => copy(hashOut, 'hash')} className="shrink-0 text-slate-400 hover:text-white">{copiedId === 'hash' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
          </div>
        </>
      ),
    },
    {
      id: 'ipconv', cat: 'network', title: '۱۴. مبدل باینری و هگز IP', tag: 'IPConv', accent: 'cyan', icon: HardDrive, keywords: 'ip binary hex integer decimal',
      body: (
        <>
          <input type="text" value={ipConv} onChange={(e) => setIpConv(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] text-slate-300 font-mono space-y-0.5" dir="ltr">
            {ipConvInfo ? (
              <>
                <div className="truncate">Bin: {ipConvInfo.binary}</div>
                <div className="text-cyan-300">Hex: {ipConvInfo.hex} | Int: {ipConvInfo.decimal}</div>
              </>
            ) : <span className="text-rose-400">آدرس IPv4 نامعتبر</span>}
          </div>
        </>
      ),
    },
    {
      id: 'mac', cat: 'network', title: '۱۵. تحلیل و سازنده MAC', tag: 'OUI', accent: 'cyan', icon: Server, keywords: 'mac oui vendor nic',
      body: (
        <>
          <input type="text" value={macVal} onChange={(e) => setMacVal(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[11px] space-y-0.5">
            {macInfo ? (
              <>
                <div className="text-emerald-400 font-medium">{macInfo.vendor}</div>
                <div className="text-[10px] font-mono text-slate-400" dir="ltr">{macInfo.dash} • {macInfo.type}</div>
              </>
            ) : <span className="text-rose-400">فرمت MAC نامعتبر (۱۲ کاراکتر هگز)</span>}
          </div>
        </>
      ),
    },
    {
      id: 'ua', cat: 'utils', title: '۱۶. سازنده User-Agent', tag: 'UA', accent: 'emerald', icon: Smartphone, keywords: 'user agent header browser client',
      body: (
        <>
          <select value={uaKey} onChange={(e) => setUaKey(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none">
            {Object.entries(USER_AGENTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] text-cyan-300 font-mono flex items-center justify-between gap-2" dir="ltr">
            <span className="truncate">{USER_AGENTS[uaKey].value}</span>
            <button onClick={() => copy(USER_AGENTS[uaKey].value, 'ua')} className="shrink-0 text-slate-400 hover:text-white">{copiedId === 'ua' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
          </div>
        </>
      ),
    },
    {
      id: 'http', cat: 'utils', title: '۱۷. مرجع کدهای HTTP', tag: 'HTTP', accent: 'emerald', icon: FileCode, keywords: 'http status code 200 403 404 502',
      body: (
        <>
          <input type="text" value={httpQuery} onChange={(e) => setHttpQuery(e.target.value)} placeholder="جستجو کد یا توضیح (مثال: 502)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] space-y-1 max-h-24 overflow-y-auto">
            {matchedCodes.length ? matchedCodes.map(([c, info]) => (
              <div key={c} className="flex justify-between gap-2">
                <span className="font-mono text-cyan-300 shrink-0" dir="ltr">{c} {info.label}</span>
                <span className="text-slate-300 truncate">{info.desc}</span>
              </div>
            )) : <span className="text-slate-500">موردی یافت نشد</span>}
          </div>
        </>
      ),
    },
    {
      id: 'bandwidth', cat: 'utils', title: '۱۸. محاسبه زمان دانلود', tag: 'Speed', accent: 'emerald', icon: Activity, keywords: 'bandwidth download speed mbps time',
      body: (
        <>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-slate-400">حجم (MB)
              <input type="number" min={0} value={fileMb} onChange={(e) => setFileMb(Number(e.target.value))} className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1 font-mono text-xs text-white" />
            </label>
            <label className="text-[10px] text-slate-400">سرعت (Mbps)
              <input type="number" min={0.1} value={speedMbps} onChange={(e) => setSpeedMbps(Number(e.target.value))} className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1 font-mono text-xs text-white" />
            </label>
          </div>
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[11px] text-cyan-300 font-medium">{dlInfo}</div>
        </>
      ),
    },
    {
      id: 'tcpping', cat: 'network', title: '۱۹. تست TCP Ping', tag: 'Ping', accent: 'cyan', icon: RefreshCw, keywords: 'tcp ping latency host',
      body: (
        <>
          <div className="flex gap-2">
            <input type="text" value={pingHost} onChange={(e) => setPingHost(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <input type="text" value={pingPort} onChange={(e) => setPingPort(e.target.value)} className="w-16 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          </div>
          <button onClick={runTcpPing} disabled={pingLoading} className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold">{pingLoading ? 'در حال سنجش...' : 'شروع پینگ'}</button>
          {pingRes && <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[11px] text-emerald-400">{pingRes}</div>}
        </>
      ),
    },
    {
      id: 'note', cat: 'utils', title: '۲۰. یادداشت‌بردار شبکه', tag: 'Notes', accent: 'emerald', icon: FileText, keywords: 'note scratchpad local save',
      body: (
        <>
          <textarea rows={3} value={mdNote} onChange={(e) => setMdNote(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 text-xs text-white outline-none" />
          <div className="flex justify-between items-center text-[10px] text-slate-500">
            <span>ذخیره خودکار در مرورگر</span>
            <button onClick={() => copy(mdNote, 'note')} className="text-cyan-400 hover:text-cyan-300">{copiedId === 'note' ? 'کپی شد' : 'کپی متن'}</button>
          </div>
        </>
      ),
    },
    {
      id: 'ipv6', cat: 'network', title: '۲۱. اعتبارسنج و گسترش IPv6', tag: 'IPv6', accent: 'cyan', icon: Globe, keywords: 'ipv6 validate expand',
      body: (
        <>
          <input type="text" value={ipv6Val} onChange={(e) => setIpv6Val(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] font-mono break-all" dir="ltr">
            {ipv6Expanded ? <span className="text-emerald-400">{ipv6Expanded}</span> : <span className="text-rose-400">آدرس IPv6 نامعتبر</span>}
          </div>
        </>
      ),
    },
    {
      id: 'edge', cat: 'network', title: '۲۲. بررسی سلامت اتصال', tag: 'Health', accent: 'cyan', icon: Shield, keywords: 'health edge online latency status',
      body: (
        <>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] text-emerald-300">{edgeStat}</div>
          <button onClick={checkEdge} disabled={edgeLoading} className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold">{edgeLoading ? 'در حال بررسی...' : 'تست سلامت و تاخیر'}</button>
        </>
      ),
    },
    {
      id: 'proxyparse', cat: 'network', title: '۲۳. پارسر لینک V2Ray/VLESS', tag: 'Config', accent: 'cyan', icon: Link2, keywords: 'vless vmess trojan ss parse config link',
      body: (
        <>
          <input type="text" value={proxyLink} onChange={(e) => setProxyLink(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] font-mono space-y-0.5 max-h-24 overflow-y-auto" dir="ltr">
            {'error' in proxyParsed ? <span className="text-rose-400">{proxyParsed.error}</span> : Object.entries(proxyParsed).map(([k, v]) => (
              <div key={k} className="truncate"><span className="text-slate-400">{k}:</span> <span className="text-cyan-300">{v}</span></div>
            ))}
          </div>
        </>
      ),
    },
    {
      id: 'units', cat: 'utils', title: '۲۴. تبدیل واحد حجم دیتا', tag: 'Data', accent: 'emerald', icon: ArrowLeftRight, keywords: 'bytes kb mb gb tb convert data unit',
      body: (
        <>
          <div className="flex gap-2">
            <input type="number" min={0} value={dataVal} onChange={(e) => setDataVal(Number(e.target.value))} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-xs text-white outline-none" dir="ltr" />
            <select value={dataUnit} onChange={(e) => setDataUnit(e.target.value as any)} className="bg-slate-950 border border-slate-700 rounded-xl px-2 text-xs text-white font-mono">
              {['B', 'KB', 'MB', 'GB', 'TB'].map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] font-mono text-emerald-300 grid grid-cols-2 gap-1" dir="ltr">
            <div>KB: {dataConverted.KB}</div>
            <div>MB: {dataConverted.MB}</div>
            <div>GB: {dataConverted.GB}</div>
            <div>TB: {dataConverted.TB}</div>
          </div>
        </>
      ),
    },
  ];

  const visibleCards = cards.filter((c) => {
    if (categoryFilter !== 'all' && c.cat !== categoryFilter) return false;
    if (!toolSearch.trim()) return true;
    const q = toolSearch.toLowerCase();
    return c.title.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q) || c.keywords.includes(q);
  });

  const accentClasses: Record<string, { border: string; text: string; badge: string }> = {
    cyan: { border: 'hover:border-cyan-500/50', text: 'text-cyan-400', badge: 'bg-cyan-500/10 text-cyan-300' },
    indigo: { border: 'hover:border-indigo-500/50', text: 'text-indigo-400', badge: 'bg-indigo-500/10 text-indigo-300' },
    emerald: { border: 'hover:border-emerald-500/50', text: 'text-emerald-400', badge: 'bg-emerald-500/10 text-emerald-300' },
  };

  return (
    <section id="all-tools-section" className="space-y-5 my-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span>جعبه ابزار کامل شبکه، امنیت و داده (۲۴ ابزار مستقل و فعال)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            تمام ابزارها به‌صورت جداگانه در همین صفحه لیست شده و بدون نیاز به تغییر تب در دسترس هستند.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={toolSearch}
              onChange={(e) => setToolSearch(e.target.value)}
              placeholder="جستجوی ابزار..."
              className="bg-slate-900 border border-slate-700 rounded-xl pr-8 pl-3 py-1.5 text-xs text-white outline-none w-44"
            />
          </div>
          {[
            { id: 'all', label: `همه (${cards.length})` },
            { id: 'network', label: 'شبکه' },
            { id: 'crypto', label: 'کد و رمز' },
            { id: 'utils', label: 'کاربردی' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                categoryFilter === cat.id
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleCards.map((card) => {
          const Icon = card.icon;
          const ac = accentClasses[card.accent];
          return (
            <div
              key={card.id}
              className={`bg-slate-900/90 border border-slate-800 ${ac.border} rounded-2xl p-4 shadow-lg flex flex-col gap-3 transition`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold flex items-center gap-1.5 ${ac.text}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{card.title}</span>
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${ac.badge}`}>
                  {card.tag}
                </span>
              </div>
              <div className="space-y-2.5 flex-1 flex flex-col justify-between">
                {card.body}
              </div>
            </div>
          );
        })}
      </div>

      {visibleCards.length === 0 && (
        <div className="text-center py-10 text-xs text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
          ابزاری با این عبارت یافت نشد.
        </div>
      )}
    </section>
  );
};
