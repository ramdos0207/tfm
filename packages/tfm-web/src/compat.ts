import type { RenderOptions, RenderResult, StoreSnapshot, TfmWasmModule } from "./types";

export interface TraQMarkdownItCompat {
  render(input: string, env?: unknown): string;
  renderInline(input: string, env?: unknown): string;
  renderToResult(input: string, options?: RenderOptions, store?: StoreSnapshot): RenderResult;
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
