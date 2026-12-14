<div align="center">

# Adam Nordling

**Education, skills and projects on one page.**<br>
No framework, no analytics, no tracking.

[![CI](https://img.shields.io/github/actions/workflow/status/adamnordling/portfolio/pipeline.yml?style=flat-square&label=CI&logo=github)](https://github.com/adamnordling/portfolio/actions/workflows/pipeline.yml)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-100%2F100-success?style=flat-square&logo=lighthouse&logoColor=white)](https://adamnordling.se/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-emerald?style=flat-square)](LICENSE)
[![BeaverCheck](https://beavercheck.com/badge?url=https%3A%2F%2Fadamnordling.se)](https://beavercheck.com/sites/adamnordling.se)

### [Open adamnordling.se →](https://adamnordling.se/)

<a href="https://adamnordling.se/">
  <img src="public/assets/og-image.png" alt="Adam Nordling: portfolio" width="720">
</a>

</div>

## About

My portfolio on a single page: what I have studied, what I work with, what I have built and what I am committing right now.

It is written in plain TypeScript, with no framework and nothing to download at runtime beyond the site itself.

| | |
| --- | --- |
| **Fast** | Prerendered HTML, inlined CSS, no runtime dependencies |
| **Personal** | English and Swedish, light and dark, three typefaces |
| **Keyboard friendly** | Full navigation and shortcuts on desktop |
| **Private** | No analytics or tracking in the site's code |
| **Secure** | Strict Content Security Policy, hosted on Cloudflare Pages |

## Run it

Requires Node.js 24 (see `.node-version`).

```bash
git clone https://github.com/adamnordling/portfolio.git
cd portfolio
npm install
npm run dev
```

| Command            | What it does                      |
| ------------------ | --------------------------------- |
| `npm run validate` | Type check, lint and format check |
| `npm run fix`      | Auto-fix, then build              |
| `npm run build`    | Production build to `dist/`       |
| `npm run preview`  | Serve the production build        |

## Structure

```text
src/
├── data/        Projects, courses and skills
├── prerender/   Build-time HTML
├── styles/      CSS cascade layers and components
└── ts/          core, features, services, utils
public/          Static assets and _headers
```

The CI workflow (validate, build, Lighthouse) is started manually from the **Actions** tab.

## License

The code is [MIT licensed](LICENSE). My photo, CV and written content are not: © Adam Nordling, all rights reserved.
