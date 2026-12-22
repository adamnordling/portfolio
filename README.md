<a href="https://adamnordling.se/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.svg"><img src=".github/readme/banner-light.svg" alt="Portfolio | Adam Nordling" width="100%"></picture></a>

<p align="center">
<a href="https://adamnordling.se/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/link-site-dark.svg"><img src=".github/readme/link-site-light.svg" alt="Open site" width="150" height="52"></picture></a>&nbsp;
<a href="#run-it"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/link-run-dark.svg"><img src=".github/readme/link-run-light.svg" alt="Run it" width="150" height="52"></picture></a>&nbsp;
<a href="#structure"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/link-structure-dark.svg"><img src=".github/readme/link-structure-light.svg" alt="Structure" width="150" height="52"></picture></a>&nbsp;
<a href="https://github.com/adamnordling"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/link-github-dark.svg"><img src=".github/readme/link-github-light.svg" alt="My GitHub" width="150" height="52"></picture></a>
</p>

<p align="center">
<b>My education, skills and projects on one page.</b><br>
Plain TypeScript, with no framework and no tracking.
</p>

<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/lighthouse-dark.svg"><img src=".github/readme/lighthouse-light.svg" alt="Lighthouse: Performance 100, Accessibility 100, Best practices 100, SEO 100" width="400"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/numbers-dark.svg"><img src=".github/readme/numbers-light.svg" alt="In numbers: HTML and CSS 23 KB, JavaScript 15 KB, Runtime deps 0, Languages 2, Typefaces 3, Trackers 0" width="400"></picture>
</p>

<p align="center">
<sub>Measured on 22 December 2026, as sent to the browser and without images. Test it yourself on <a href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fadamnordling.se%2F">PageSpeed Insights</a> or <a href="https://beavercheck.com/sites/adamnordling.se">BeaverCheck</a>.</sub>
</p>

<h3 align="center"><a id="features"></a><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/title-features-dark.svg"><img src=".github/readme/title-features-light.svg" alt="Features" width="400"></picture></h3>

<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/feature-fast-dark.svg"><img src=".github/readme/feature-fast-light.svg" alt="Fast: Finished HTML with the CSS inside it. Everything decorative waits until the browser is idle." width="400"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/feature-sand-dark.svg"><img src=".github/readme/feature-sand-light.svg" alt="Living sand: The background is sand that scatters from the pointer and settles back into place." width="400"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/feature-personal-dark.svg"><img src=".github/readme/feature-personal-light.svg" alt="Personal: English and Swedish, light and dark, three typefaces. Follows your system until you choose." width="400"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/feature-current-dark.svg"><img src=".github/readme/feature-current-light.svg" alt="Always current: Shows my latest commits straight from GitHub, loaded only when you get near them." width="400"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/feature-keyboard-dark.svg"><img src=".github/readme/feature-keyboard-light.svg" alt="Keyboard friendly: Everything can be reached without a mouse, and reduced motion is respected." width="400"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/feature-private-dark.svg"><img src=".github/readme/feature-private-light.svg" alt="Private and secure: No analytics, cookies or tracking in the code, and a strict Content Security Policy." width="400"></picture>
</p>

<h3 align="center"><a id="how-it-works"></a><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/title-how-it-works-dark.svg"><img src=".github/readme/title-how-it-works-light.svg" alt="How it works" width="400"></picture></h3>

<p align="center">
<a href="src/data"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/step-write-dark.svg"><img src=".github/readme/step-write-light.svg" alt="1. Write: Projects, courses and skills are typed data in two languages, kept apart from the markup. See src/data" width="265" height="188"></picture></a>
<a href="vite.config.ts"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/step-build-dark.svg"><img src=".github/readme/step-build-light.svg" alt="2. Build: Vite writes the finished HTML and stops if an inline script does not match its security hash. See vite.config.ts" width="265" height="188"></picture></a>
<a href="public/_headers"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/step-serve-dark.svg"><img src=".github/readme/step-serve-light.svg" alt="3. Serve: Cloudflare Pages sends static files with strict headers, and hashed files are cached for a year. See public/_headers" width="265" height="188"></picture></a>
</p>

<h3 align="center"><a id="run-it"></a><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/title-run-it-dark.svg"><img src=".github/readme/title-run-it-light.svg" alt="Run it" width="400"></picture></h3>

Needs Node.js 22.13+ or 24+. The version used for development is in [`.node-version`](.node-version).

```bash
git clone https://github.com/adamnordling/portfolio.git
cd portfolio
npm install
npm run dev
```

```bash
npm run validate   # Type check, lint and format check
npm run fix        # Auto-fix, then build
npm run build      # Production build to dist/
npm run preview    # Serve the production build
```

<h3 align="center"><a id="structure"></a><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/title-structure-dark.svg"><img src=".github/readme/title-structure-light.svg" alt="Structure" width="400"></picture></h3>

```text
index.html          The page, with markers that the build fills in
privacy.html        Privacy page, with 404.html beside it
vite.config.ts      Prerendering, inlined CSS and the script hash check
public/             CV, icons and _headers, served as they are
src/
├── assets/         Portrait and project images
├── data/           Projects, courses and skills, in English and Swedish
├── prerender/      Turns the data into HTML at build time
├── styles/         CSS cascade layers and components
└── ts/
    ├── core/       Language, theme and keyboard
    ├── features/   Sand, popups, filters and everything else you can touch
    ├── services/   Latest commits from GitHub
    └── utils/      DOM, storage and HTML escaping
```

<h3 align="center"><a id="license"></a><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/title-license-dark.svg"><img src=".github/readme/title-license-light.svg" alt="License" width="400"></picture></h3>

<p align="center">
The code is <a href="LICENSE">MIT licensed</a>, so feel free to build on it.<br>
My photo, CV and written content are not included: © Adam Nordling, all rights reserved.
</p>
