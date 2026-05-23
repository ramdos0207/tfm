export interface EmbeddingOrUrl {
  type: string;
  id?: string;
  url?: string;
}

export default class EmbeddingExtractor {
  readonly basePath: string;

  constructor(basePath: string) {
    this.basePath = basePath;
  }

  urlToEmbeddingData() {
    throw new Error("TODO: EmbeddingExtractor.urlToEmbeddingData compatibility shim is not implemented yet");
  }

  extract() {
    throw new Error("TODO: EmbeddingExtractor.extract compatibility shim is not implemented yet");
  }

  removeTailEmbeddings() {
    throw new Error("TODO: EmbeddingExtractor.removeTailEmbeddings compatibility shim is not implemented yet");
  }
}
