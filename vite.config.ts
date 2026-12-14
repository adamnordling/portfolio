import { defineConfig, type Plugin } from 'vite';
import { minify } from 'html-minifier-terser';
import { renderSections } from './src/prerender/render';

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
                // Keep stylesheets this page does not link: deleting them would break whatever does
                if (!linkTag.test(inlinedHtml)) continue;

                const css = typeof asset.source === 'string' ? asset.source : new TextDecoder().decode(asset.source);
                // A replacer function keeps `$` sequences in the CSS literal
                inlinedHtml = inlinedHtml.replace(linkTag, () => `<style>${css}</style>`);
                Reflect.deleteProperty(ctx.bundle, fileName);
            }

            return await minify(inlinedHtml, {
                collapseWhitespace: true,
                removeComments: true,
                removeRedundantAttributes: true,
                useShortDoctype: true,
                minifyCSS: true
            });
        }
    };
}

export default defineConfig({
    base: './',
    root: './',
    publicDir: 'public',
    plugins: [renderSectionsPlugin(), inlineAndMinifyHtml()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        target: 'es2022',
        cssCodeSplit: false
    }
});
