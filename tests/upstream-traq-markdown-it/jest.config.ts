import type { Config } from "jest";

const config: Config = {
  testEnvironment: "node",
  roots: ["<rootDir>/public", "<rootDir>/internal"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          target: "ES2022",
          module: "CommonJS",
          moduleResolution: "Node",
          baseUrl: ".",
          paths: {
            "#/*": ["adapter/*"],
          },
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
        },
        diagnostics: false,
      },
    ],
  },
  moduleNameMapper: {
    "^@traptitech/traq-markdown-it$": "<rootDir>/adapter/index.ts",
    "^#/traQMarkdownIt$": "<rootDir>/adapter/traQMarkdownIt.ts",
    "^#/InlineRenderer$": "<rootDir>/adapter/InlineRenderer.ts",
    "^#/Store$": "<rootDir>/adapter/Store.ts",
    "^#/json$": "<rootDir>/adapter/json.ts",
    "^#/stamp$": "<rootDir>/adapter/stamp.ts",
    "^#/embeddingExtractor$": "<rootDir>/adapter/embeddingExtractor.ts",
  },
  setupFilesAfterEnv: ["<rootDir>/setup.ts"],
};

export default config;
