import '../css/app.css';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { TavernPageLoader } from './Components/ui/TavernPageLoader';

const appName = import.meta.env.VITE_APP_NAME || 'Cyber_Project';

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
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
                <TavernPageLoader />
            </>
        );
    },
    progress: false,
});
