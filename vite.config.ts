import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { minify } from 'html-minifier-terser';
import { LANG_SCRIPT, THEME_SCRIPT } from './src/prerender/chrome.ts';
import { renderSections } from './src/prerender/render.ts';

/** public/_headers allows the inline scripts by hash, so a stale one would block them in production. */
function checkScriptHashes(): Plugin {
    return {
        name: 'check-script-hashes',
        apply: 'build',
        buildStart(): void {
            const headers = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8');

            for (const [name, script] of Object.entries({ LANG_SCRIPT, THEME_SCRIPT })) {
                // The minifier trims the content, and the browser hashes what is left
                const content = script.replace(/^<script>|<\/script>$/g, '').trim();
                const hash = `'sha256-${createHash('sha256').update(content).digest('base64')}'`;
                if (!headers.includes(hash)) this.error(`public/_headers is missing ${hash} for ${name}`);
            }
        }
    };
}

/** Fills the `<!-- build:name -->` markers in index.html, in dev and in the build. */
function renderSectionsPlugin(): Plugin {
    return { name: 'render-sections', transformIndexHtml: { order: 'pre', handler: renderSections } };
}

function inlineAndMinifyHtml(): Plugin {
    return {
        name: 'inline-and-minify-html',
        apply: 'build',
        enforce: 'post',
        async transformIndexHtml(html, ctx): Promise<string> {
            if (!ctx.bundle) return html;
            let inlinedHtml = html;

            for (const [fileName, asset] of Object.entries(ctx.bundle)) {
                if (!fileName.endsWith('.css') || asset.type !== 'asset') continue;

                const linkTag = new RegExp(`<link[^>]*href="[^"]*${fileName}"[^>]*>`, 'i');
                // Only this page's stylesheets. The files stay in dist: other pages may link the same one
                if (!linkTag.test(inlinedHtml)) continue;

                const css = typeof asset.source === 'string' ? asset.source : new TextDecoder().decode(asset.source);
                // A replacer function keeps `$` sequences in the CSS literal
                inlinedHtml = inlinedHtml.replace(linkTag, () => `<style>${css}</style>`);
            }

            return await minify(inlinedHtml, {
                collapseWhitespace: true,
                removeComments: true,
                removeRedundantAttributes: true,
                useShortDoctype: true
            });
        }
    };
}

export default defineConfig({
    // Root-absolute asset URLs: 404.html is served from any depth
    base: '/',
    root: './',
    publicDir: 'public',
    plugins: [checkScriptHashes(), renderSectionsPlugin(), inlineAndMinifyHtml()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        // Content-hashed output only, so public/_headers can cache this folder forever (public/assets keeps fixed URLs)
        assetsDir: 'static',
        // Every image stays a file: inlined ones would bloat the HTML, which is never cached
        assetsInlineLimit: 0,
        target: 'es2022',
        // Older browsers, like Safari before 17, only load the shared script a little later without it
        modulePreload: { polyfill: false },
        cssCodeSplit: true,
        rolldownOptions: {
            input: {
                main: 'index.html',
                notFound: '404.html',
                privacy: 'privacy.html'
            }
        }
    }
});
