import { differentialCases } from "./cases";

// TODO(tfm): Enable after the tfm-web wasm package is implemented and the current
// @traptitech/traq-markdown-it package is added as a devDependency for comparison.
describe.skip("traq-markdown-it differential conformance", () => {
  it.each(differentialCases)("$name", ({ markdown }) => {
    expect(markdown).toEqual(expect.any(String));
  });
});
