// Derived from traPtitech/traq-markdown-it tests/json.test.ts.
// Original license: MIT. See ../LICENSE.note.md.
import jsonPlugin, { isStructData, validate } from "#/json";
import { setup } from "../setupMd";

void jsonPlugin;
void isStructData;
void validate;
void setup;

// TODO(tfm): Port validation and render cases to tfm-core semantic fixtures.
// Skipped initially because this test imports markdown-it plugin internals and
// validates JS-specific intermediate structures.
describe.skip("json plugin compatibility", () => {
  test.todo("can validate StructData: empty, valid, invalid");
  test.todo("can validate ValidStructData: empty, invalid, valid user");
  test.todo("can render user, group, channel, and invalid JSON markers");
});
