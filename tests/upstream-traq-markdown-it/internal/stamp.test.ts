// Derived from traPtitech/traq-markdown-it tests/stamp.test.ts.
// Original license: MIT. See ../LICENSE.note.md.
import stampPlugin, {
  hexReg,
  hslReg,
  renderHexStamp,
  renderHslStamp,
  renderNormalStamp,
  renderUserStamp,
} from "#/stamp";
import { setup } from "../setupMd";

void stampPlugin;
void hexReg;
void hslReg;
void renderHexStamp;
void renderHslStamp;
void renderNormalStamp;
void renderUserStamp;
void setup;

// TODO(tfm): Port observable stamp render cases first, then add a compat shim
// only for public APIs that really need it. Skipped initially because this file
// asserts markdown-it token metadata and upstream stamp plugin helpers.
describe.skip("stamp plugin compatibility", () => {
  test.todo("can render normal stamps");
  test.todo("can render user stamps and webhook user stamps");
  test.todo("can render hex and hsl color stamps");
  test.todo("can render size and animation effects");
  test.todo("preserves upstream token metadata for stamp matches if a shim becomes necessary");
  test.todo("uses generateStampHref when provided by the store");
});
