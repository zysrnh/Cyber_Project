import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

const rawBasePath = (process.env.VITE_SUBFOLDER_BASE || '').replace(/\/+$/, '');

function rewriteSubfolderAssets(basePath) {
    return {
        name: 'rewrite-subfolder-assets',
        enforce: 'pre',
        transform(code, id) {
            if (!basePath) return null;
            if (!id.includes('resources')) return null;
            if (!code.includes('/landing/') && !code.includes('/images/')) return null;
            const rewritten = code
                .replaceAll("'/landing/", `'${basePath}/landing/`)
                .replaceAll('"/landing/', `"${basePath}/landing/`)
                .replaceAll('`/landing/', `\`${basePath}/landing/`)
                .replaceAll('url(/landing/', `url(${basePath}/landing/`)
                .replaceAll("'/images/", `'${basePath}/images/`)
                .replaceAll('"/images/', `"${basePath}/images/`)
                .replaceAll('`/images/', `\`${basePath}/images/`)
                .replaceAll('url(/images/', `url(${basePath}/images/`);
            return rewritten === code ? null : { code: rewritten, map: null };
        },
    };
}

export default defineConfig({
    ...(rawBasePath ? { base: `${rawBasePath}/build/` } : {}),
    plugins: [
        rewriteSubfolderAssets(rawBasePath),
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
        },
    },
});
