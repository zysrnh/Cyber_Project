import React from 'react';

const URL_REGEX = /(https?:\/\/[^\s<>"']+)/g;

/**
 * Splits plain text into text and clickable anchor links for http/https URLs (e.g. WordPress links).
 */
export function renderTextWithLinks(
    text: string,
    linkClassName = 'underline font-semibold text-[#7A2A14] hover:text-[#4F1809] break-all',
): React.ReactNode {
    if (!text) return null;
    const parts = text.split(URL_REGEX);
    return parts.map((part, index) => {
        if (/^https?:\/\/[^\s<>"']+$/.test(part)) {
            return (
                <a
                    key={index}
                    href={part}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={linkClassName}
                >
                    {part}
                </a>
            );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
    });
}
