import type { RenderOptions, RenderResult, StoreSnapshot, TfmWasmModule } from "./types";

export interface TraQMarkdownItCompat {
  render(input: string, env?: unknown): string;
  renderInline(input: string, env?: unknown): string;
  renderToResult(input: string, options?: RenderOptions, store?: StoreSnapshot): RenderResult;
}

export class traQMarkdownIt {
  readonly store: unknown;
  readonly plugins: unknown[];
  readonly basePath?: string;

  constructor(store: unknown = {}, plugins: unknown[] = [], basePath?: string) {
    this.store = store;
    this.plugins = plugins;
    this.basePath = basePath;
  }

  render(input: string, _env?: unknown): RenderResult {
    return renderStub(input, false);
  }

  renderInline(input: string, _env?: unknown): RenderResult {
    return renderStub(input, true);
  }
}

export function createTraQMarkdownItCompat(wasm: TfmWasmModule): TraQMarkdownItCompat {
  return {
    render(input: string, env?: unknown): string {
      const { options, store } = normalizeCompatEnv(env);
      return wasm.render(input, options, store).renderedText;
    },
    renderInline(input: string, env?: unknown): string {
      const { options, store } = normalizeCompatEnv(env);
      return wasm.renderInline(input, options, store).renderedText;
    },
    renderToResult(input: string, options: RenderOptions = {}, store: StoreSnapshot = {}): RenderResult {
      return wasm.render(input, options, store);
    },
  };
}

function normalizeCompatEnv(env: unknown): {
  options: RenderOptions;
  store: StoreSnapshot;
} {
  // TODO: Map traq-markdown-it public env fields once the conformance suite is imported.
  if (!isObject(env)) {
    return { options: {}, store: {} };
  }

  return {
    options: isObject(env.options) ? (env.options as RenderOptions) : {},
    store: isObject(env.store) ? (env.store as StoreSnapshot) : {},
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function renderStub(input: string, inline: boolean): RenderResult {
  const renderedText = inline ? escapeHtml(input) : `<p>${escapeHtml(input)}</p>\n`;

  return {
    rawText: input,
    renderedText,
    plainText: input,
    notificationText: input,
    mentions: [],
    channelReferences: [],
    userIconReferences: [],
    stamps: [],
    stampEffects: [],
    spoilers: [],
    embeddings: [],
  };
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
