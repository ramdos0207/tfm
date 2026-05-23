// Derived from traPtitech/traq-markdown-it tests/embeddingExtractor.spec.ts.
// Original license: MIT. See ../LICENSE.note.md.
import EmbeddingExtractor, { type EmbeddingOrUrl } from "#/embeddingExtractor";
import { setup } from "../setupMd";

void EmbeddingExtractor;
void setup;
type _EmbeddingOrUrl = EmbeddingOrUrl;

// TODO(tfm): Port these cases to tfm-core semantic fixtures.
// Skipped initially because this test depends on markdown-it tokens and the
// upstream EmbeddingExtractor class rather than the public tfm semantic result.
describe.skip("embeddingExtractor internal compatibility", () => {
  test.todo("urlToEmbeddingData ignores mailto, invalid URLs, and incomplete file URLs");
  test.todo("extracts file embeddings from bare URLs and link URLs");
  test.todo("ignores embeddings inside spoilers and code blocks");
  test.todo("extracts external URLs while ignoring internal non-embedding URLs");
  test.todo("removes tail file embeddings without removing ordinary URLs");
});
