# astro-html-validate

Validate generated Astro HTML with [html-validate](https://html-validate.org/) during `astro build`.

This integration uses your existing html-validate configuration (for example `.htmlvalidate.json`).

## Installation

```bash
# Astro CLI (recommended)
pnpm astro add astro-html-validate

# pick one
pnpm add -D astro-html-validate html-validate
npm install -D astro-html-validate html-validate
yarn add -D astro-html-validate html-validate
```

## Usage

```ts
// astro.config.mjs
import { defineConfig } from "astro/config";
import htmlValidate from "astro-html-validate";

export default defineConfig({
  integrations: [
    htmlValidate({
      patterns: ["**/*.html"],
      formatter: "text",
      failOnWarning: false,
      allowEmpty: true,
    }),
  ],
});
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `patterns` | `string \| string[]` | `['**/*.html']` | File globs to validate, relative to Astro output directory. |
| `formatter` | `string` | `'text'` | html-validate formatter to use for console output. |
| `failOnWarning` | `boolean` | `false` | Fail build when warnings are present. |
| `allowEmpty` | `boolean` | `true` | If no files match, warn instead of failing. |

## How config is resolved

`html-validate` auto-discovers configuration from your project root and file paths, so your existing `.htmlvalidate.*` config will be applied to build output.

## Development

```bash
pnpm install
pnpm run lint
pnpm run build
```

## Publishing

This package is configured for public npm publishing and Astro integrations discovery:

- Package name starts with `astro-`
- Includes `astro` and `astro-integration` keywords
- Uses npm provenance (`.npmrc` sets `provenance=true`)

Release checklist:

1. Update `version` in `package.json`.
2. Run `pnpm run check:release`.
3. Publish to npm (or create a GitHub Release to trigger `.github/workflows/release.yml`).
4. Confirm the npm package metadata (description, README, repository links, keywords) is accurate for Astro Integrations listing.

## License

MIT
