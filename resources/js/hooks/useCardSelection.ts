import { useState } from 'react';

export function useCardSelection() {
    const [activeIndex, setActiveIndex] = useState(1);
    const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
    const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
    return { activeIndex, setActiveIndex, revealedMap, setRevealedMap, flippedMap, setFlippedMap };
}
