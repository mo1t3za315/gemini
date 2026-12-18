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

export type ProtocolFilter = 'all' | 'vless' | 'vmess' | 'trojan' | 'shadowsocks' | 'hysteria2' | 'tuic';

export type SecurityFilter = 'all' | 'reality' | 'tls' | 'none';

export type SortOption = 'ping-asc' | 'ping-desc' | 'name-asc' | 'country';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
}

export type ChatRole = 'network_expert' | 'bypass_specialist' | 'troubleshooter' | 'security_architect';

export type ChatModel = 'gemini-3.1-flash-lite' | 'gemini-3.5-flash' | 'gemini-3.1-pro-preview';

export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3';
