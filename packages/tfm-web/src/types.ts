export interface RenderOptions {
  inline?: boolean;
}

export interface ParseOptions {
  inline?: boolean;
}

export interface StoreSnapshot {
  users?: StoreUser[];
  channels?: StoreChannel[];
  stamps?: StoreStamp[];
  extra?: unknown;
}

export interface StoreUser {
  id: string;
  name: string;
  displayName?: string;
}

export interface StoreChannel {
  id: string;
  name: string;
  path?: string[];
}

export interface StoreStamp {
  id: string;
  name: string;
}

export interface SemanticInfo {
  mentions: Mention[];
  channelReferences: ChannelReference[];
  userIconReferences: UserIconReference[];
  stamps: StampReference[];
  stampEffects: StampEffect[];
  spoilers: SpoilerRange[];
  embeddings: Embedding[];
}

export interface RenderResult extends SemanticInfo {
  rawText: string;
  renderedText: string;
  plainText: string;
  notificationText: string;
}

export interface ParseResult extends SemanticInfo {
  rawText: string;
  plainText: string;
  notificationText: string;
  ast: unknown;
}

export interface Mention {
  raw: string;
  userId?: string;
  start: number;
  end: number;
}

export interface ChannelReference {
  raw: string;
  channelId?: string;
  start: number;
  end: number;
}

export interface UserIconReference {
  raw: string;
  userId?: string;
  start: number;
  end: number;
}

export interface StampReference {
  raw: string;
  stampId?: string;
  start: number;
  end: number;
}

export interface StampEffect {
  raw: string;
  stampId?: string;
  start: number;
  end: number;
}

export interface SpoilerRange {
  start: number;
  end: number;
}

export interface Embedding {
  raw: string;
  url: string;
  start: number;
  end: number;
}

export interface TfmWasmModule {
  render(input: string, options?: RenderOptions, store?: StoreSnapshot): RenderResult;
  renderInline(input: string, options?: RenderOptions, store?: StoreSnapshot): RenderResult;
  parse(input: string, options?: ParseOptions, store?: StoreSnapshot): ParseResult;
}
