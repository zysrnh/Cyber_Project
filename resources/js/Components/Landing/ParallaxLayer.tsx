import React from 'react';
import type { ParallaxState } from '@/hooks/useParallax';

export interface ParallaxLayerProps {
    parallax: ParallaxState;
    scrollFactor: number;
    mouseFactor?: number;
    className?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
}

export function ParallaxLayer({
    parallax,
    scrollFactor,
    mouseFactor = 0,
    className = '',
    style,
    children,
}: ParallaxLayerProps) {
    const transform = parallax.reducedMotion
        ? 'translate3d(0, 0, 0)'
        : `translate3d(${(parallax.mouseX * mouseFactor).toFixed(2)}px, ${(
              parallax.scrollY * -scrollFactor +
              parallax.mouseY * mouseFactor
          ).toFixed(2)}px, 0)`;

    return (
        <div
            className={`pointer-events-none will-change-transform ${className}`}
            style={{ ...style, transform }}
        >
            {children}
        </div>
    );
}
