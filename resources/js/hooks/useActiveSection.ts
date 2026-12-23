import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds: string[], enabled = true): string {
    const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? 'hero');

    useEffect(() => {
        if (!enabled) return;
        const elements = sectionIds
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) return;

        const update = () => {
            const midpoint = window.innerHeight / 2;
            const current = elements.find(el => el.getBoundingClientRect().bottom > midpoint);
            setActiveId(current?.id ?? elements[elements.length - 1].id);
        };

        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [sectionIds, enabled]);

    return activeId;
}
