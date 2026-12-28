import '../css/app.css';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { TavernPageLoader } from './Components/ui/TavernPageLoader';

const appName = 'CyberTavern';

function syncFavicon() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const saved =
        window.localStorage.getItem('landing_mode') ??
        window.localStorage.getItem('cybertavern_ui_mode');
    const isNormal = saved === 'normal';
    const targetHref = isNormal ? '/favicon-normal.svg' : '/favicon.svg';
    document
        .querySelectorAll<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]')
        .forEach((link) => {
            if (!link.href.endsWith(targetHref)) {
                link.href = targetHref;
            }
        });
}

if (typeof window !== 'undefined') {
    syncFavicon();
    const originalSetItem = window.localStorage.setItem.bind(window.localStorage);
    window.localStorage.setItem = (key: string, value: string) => {
        originalSetItem(key, value);
        if (key === 'landing_mode' || key === 'cybertavern_ui_mode') {
            syncFavicon();
        }
    };
    window.addEventListener('storage', syncFavicon);
    router.on('navigate', syncFavicon);
}

const appBase =
    document
        .querySelector<HTMLMetaElement>('meta[name="app-base"]')
        ?.content.replace(/\/+$/, '') || '';

if (appBase) {
    router.on('before', (event) => {
        const visitUrl = event.detail.visit.url;
        if (
            visitUrl.origin === window.location.origin &&
            visitUrl.pathname.startsWith('/') &&
            visitUrl.pathname !== appBase &&
            !visitUrl.pathname.startsWith(`${appBase}/`)
        ) {
            visitUrl.pathname = `${appBase}${visitUrl.pathname === '/' ? '' : visitUrl.pathname}`;
        }
    });
}

createInertiaApp({
    title: (title) => {
        if (!title || title === appName) return appName;
        const clean = title.replace(/\s*[—–-]\s*(CyberTavern|Cyberlabs)\s*$/i, '').trim();
        return clean && clean !== appName ? `${clean} — ${appName}` : appName;
    },
    resolve: async (name) => {
        const mod = await resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob<{ default: ComponentType }>('./Pages/**/*.tsx')
        );
        return mod.default;
    },
    setup({ el, App, props }) {
        if (!el) return;
        createRoot(el).render(
            <>
                <App {...props} />
                <TavernPageLoader initialComponent={props.initialPage.component} />
            </>
        );
    },
    progress: false,
});
