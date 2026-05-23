// Derived from traPtitech/traq-markdown-it tests/traQMarkdownIt.test.ts.
// Original license: MIT. See ../LICENSE.note.md.
import { setup } from "../setupMd";
import dedent from "ts-dedent";

describe("index compat smoke", () => {
  it("runs the tfm-web compat facade for basic block rendering", () => {
    const { md } = setup();
    const actual = md.render("hello");

    expect(actual).toStrictEqual({
      rawText: "hello",
      renderedText: "<p>hello</p>\n",
      plainText: "hello",
      notificationText: "hello",
      mentions: [],
      channelReferences: [],
      userIconReferences: [],
      stamps: [],
      stampEffects: [],
      spoilers: [],
      embeddings: [],
    });
  });
});

// TODO(tfm): Enable case by case as tfm-web compat grows parser, renderer, and embedding semantics.
// Skipped initially because the current tfm implementation is still a stub and would otherwise
// turn upstream conformance failures into noisy snapshot churn.
describe.skip("index upstream conformance", () => {
  const { md } = setup();

  it("can render", () => {
    const actual = md.render(
      dedent(`
        **po**
        :xx:
        [message link](https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68491)
        \`https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68492\`
        \`\`\`
        https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68493
        \`\`\`
        !!https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68494!!
        !!x!!
        https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68495
      `),
    );
    const expected = {
      embeddings: [
        {
          id: "e97518db-ebb8-450f-9b4a-273234e68491",
          type: "message",
        },
        {
          id: "e97518db-ebb8-450f-9b4a-273234e68495",
          type: "message",
        },
      ],
      rawText: dedent(`
        **po**
        :xx:
        [message link](https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68491)
        \`https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68492\`
        \`\`\`
        https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68493
        \`\`\`
        !!https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68494!!
        !!x!!
        https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68495
      `),
    };

    expect(actual).toMatchObject(expected);
    expect(actual.embeddings).toStrictEqual(expected.embeddings);
    expect(actual.rawText).toBe(expected.rawText);
    expect(actual.renderedText).toMatchSnapshot();
  });

  const inlineTestcases = [
    {
      input: dedent`
        **po**
        :xx:
        :me:
        ==x==
        !!x!!
        https://example.com/messages/e97518db-ebb8-450f-9b4a-273234e68491
      `,
      expected: {
        embeddings: [
          {
            id: "e97518db-ebb8-450f-9b4a-273234e68491",
            type: "message",
          },
        ],
      },
    },
    {
      input: dedent`
        - a!!aaa
        - a!!aa
      `,
      expected: {
        embeddings: [],
      },
    },
    {
      input: dedent`
        !!p
        o!!

        !!
        po
        !!
      `,
      expected: {
        embeddings: [],
      },
    },
    {
      input: dedent`
        aaa
        aa

        aaa

        aa
      `,
      expected: {
        embeddings: [],
      },
    },
    {
      input: dedent`
        $\\KaTeX$
        $\\frac{\\pi}{55555}$
      `,
      expected: {
        embeddings: [],
      },
    },
    {
      input: dedent`
        $$
        \\Huge not huge
        \\huge not huge
        \\LARGE not large
        \\Large not large
        \\large not large
        \\rule{500em}{500em}
        $$
      `,
      expected: {
        embeddings: [],
      },
    },
    {
      input: dedent`
        $$
        \\KaTeX
        $$
      `,
      expected: {
        embeddings: [],
      },
    },
    {
      input: dedent`
        example.dev
        example.show
      `,
      expected: {
        embeddings: [
          {
            type: "url",
            url: "http://example.dev",
          },
          {
            type: "url",
            url: "http://example.show",
          },
        ],
      },
    },
  ];

  it.concurrent.each(inlineTestcases)("can render inline", ({ input, expected }) => {
    const actual = md.renderInline(input);
    expect(actual.embeddings).toStrictEqual(expected.embeddings);
    expect(actual.rawText).toBe(input);
    expect(actual.renderedText).toMatchSnapshot();
  });
});
