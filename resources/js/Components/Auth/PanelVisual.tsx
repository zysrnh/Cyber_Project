import { useId } from 'react';

export type PanelId = 'npc-prog' | 'npc-dkv' | 'npc-dm' | 'account';

const materials = {
    frost: ['#F9FCFF', '#D0E3FF', '#7096D1', '#D0E3FF'],
    edge: ['#334EAC', '#F9FCFF', '#7096D1', '#334EAC', '#081F5C', '#7096D1', '#F2F7FF'],
    face: ['#F2F7FF', '#7096D1', '#D0E3FF', '#7096D1', '#334EAC'],
    cobalt: ['#7096D1', '#334EAC', '#081F5C', '#334EAC'],
    shine: ['#F9FCFF', '#D0E3FF', '#7096D1', '#F9FCFF'],
};

function GlassMaterials({ prefix }: { prefix: string }) {
    return (
        <defs>
            {Object.entries(materials).map(([name, stops]) => (
                <linearGradient key={name} id={prefix + name} x2="100%" y2={name === 'edge' ? '0%' : '72%'}>
                    {stops.map((color, i) => (
                        <stop key={i} offset={i / (stops.length - 1)} stopColor={color} />
                    ))}
                </linearGradient>
            ))}
            <radialGradient id={prefix + 'bead'} cx=".28" cy=".18" r=".84">
                <stop stopColor="#F9FCFF" />
                <stop offset=".28" stopColor="#7096D1" />
                <stop offset=".72" stopColor="#334EAC" />
                <stop offset=".93" stopColor="#081F5C" />
                <stop offset="1" stopColor="#7096D1" />
            </radialGradient>
            <filter id={prefix + 'bloom'} x="-70%" y="-70%" width="240%" height="240%">
                <feGaussianBlur stdDeviation="5" />
            </filter>
        </defs>
    );
}

type Paint = (name: keyof typeof materials | 'bead' | 'bloom') => string;

function CodeStack({ paint }: { paint: Paint }) {
    const lid = 'M57 80 167 26Q180 20 193 26L303 80Q317 88 303 96L193 151Q180 157 167 151L57 96Q43 88 57 80Z';
    const bevel = 'M50 88Q50 93 57 96L167 151Q180 157 193 151L303 96Q310 93 310 88V116Q310 121 303 125L193 180Q180 186 167 180L57 125Q50 121 50 116Z';
    const glyph = 'M146 66 107 86 146 105 M214 66 253 86 214 105 M194 57 166 116';
    return (
        <>
            {[2, 1, 0].map(level => (
                <g key={level} transform={`translate(0 ${level * 47})`}>
                    <g className={`nev-code-level nev-level-${level}`}>
                        <path d={bevel} fill={paint('edge')} stroke={paint('shine')} />
                        <path d={bevel} fill={paint('cobalt')} opacity=".44" />
                        <path d="M58 116 168 171Q180 177 192 171L303 116" stroke="#D0E3FF" strokeWidth="2" />
                        <path d="M180 156V180" stroke="#F9FCFF" strokeOpacity=".8" />
                        <path d={lid} fill={level ? paint('cobalt') : paint('frost')} stroke={paint('shine')} strokeWidth="2.5" />
                        <path d={lid} transform="translate(14 7) scale(.92)" stroke="#F9FCFF" opacity=".55" />
                        {[0, 1, 2].map(i => <circle key={i} cx={73 + i * 11} cy={118 + i * 5.5} r="2.8" fill="#F9FCFF" />)}
                        <path d="M216 153 288 117" stroke="#081F5C" strokeWidth="5" />
                        <path d="M216 152 273 123.5" stroke="#D0E3FF" strokeWidth="2" />
                    </g>
                </g>
            ))}
            <g className="nev-code-level nev-level-0" strokeWidth="10">
                <path d={glyph} transform="translate(0 4)" stroke="#081F5C" />
                <path d={glyph} stroke={paint('cobalt')} />
                <path d={glyph} transform="translate(-1 -4)" stroke="#F9FCFF" strokeWidth="1.4" />
            </g>
        </>
    );
}

function DesignCurve({ paint }: { paint: Paint }) {
    const ribbon = 'M50 218 C145 -60 221 342 309 72';
    return (
        <>
            <g transform="rotate(24 180 148)">
                <ellipse cx="189" cy="151" rx="106" ry="124" fill={paint('edge')} stroke={paint('shine')} />
                <ellipse cx="178" cy="147" rx="106" ry="124" fill={paint('frost')} stroke="#F9FCFF" strokeWidth="2" />
                <ellipse cx="178" cy="147" rx="98" ry="116" stroke="#F9FCFF" opacity=".75" />
                <ellipse cx="178" cy="147" rx="71" ry="84" fill={paint('face')} fillOpacity=".48" stroke="#F9FCFF" />
                {['#081F5C', '#334EAC', '#D0E3FF'].map((color, i) => (
                    <g key={color} transform={`translate(${150 + i * 28} 220)`}>
                        <circle r="11" cy="2" fill={paint('edge')} />
                        <circle r="11" fill={color} stroke="#F9FCFF" />
                    </g>
                ))}
            </g>
            <path d="M50 218 104 60M309 72 256 234" stroke="#334EAC" strokeWidth="3" />
            <path d="M49 218 103 60M308 72 255 234" stroke="#F9FCFF" />
            <circle cx="104" cy="60" r="10" fill={paint('bead')} stroke="#D0E3FF" />
            <circle cx="256" cy="234" r="10" fill={paint('bead')} stroke="#D0E3FF" />
            <g className="nev-ribbon">
                <path d={ribbon} transform="translate(0 8)" stroke={paint('edge')} strokeWidth="24" />
                <path d={ribbon} stroke={paint('cobalt')} strokeWidth="24" />
                <path d={ribbon} transform="translate(0 -7)" stroke={paint('shine')} strokeWidth="3" />
                {[[50, 218], [309, 72]].map(([x, y]) => (
                    <g key={x} transform={`translate(${x} ${y}) rotate(-12)`}>
                        <rect x="-18" y="-12" width="38" height="38" rx="7" fill={paint('edge')} />
                        <rect x="-20" y="-19" width="38" height="38" rx="7" fill={paint('frost')} stroke="#F9FCFF" strokeWidth="2" />
                        <rect x="-11" y="-10" width="20" height="20" rx="3" fill={paint('cobalt')} />
                    </g>
                ))}
            </g>
        </>
    );
}

function GrowthChart({ paint }: { paint: Paint }) {
    const arrow = 'M42 233Q173 227 269 80L253 74 310 32 305 101 289 91Q191 242 42 245Z';
    return (
        <>
            <g transform="translate(133 115) rotate(20) scale(.93 1)" opacity=".8">
                {[87, 54, 21].map(r => (
                    <g key={r}>
                        <circle cx="6" cy="4" r={r} stroke={paint('edge')} strokeWidth="18" />
                        <circle r={r} stroke={paint('frost')} strokeWidth="17" />
                        <circle r={r + 8} stroke="#F9FCFF" />
                    </g>
                ))}
            </g>
            {[52, 90, 138, 197].map((h, i) => (
                <g key={h} transform={`translate(${43 + i * 65} ${271 - i * 7})`}>
                    <g className="nev-bar" style={{ transitionDelay: `${i * 65}ms` }}>
                        <path d={`M0 -12 36 0V-${h}L0 -${h + 12}Z`} fill={paint('face')} stroke={paint('shine')} />
                        <path d={`M36 0 58 -13V-${h + 13}L36 -${h}Z`} fill={paint('cobalt')} stroke={paint('shine')} />
                        <path d={`M0 -${h + 12} 22 -${h + 25} 58 -${h + 13} 36 -${h}Z`} fill={paint('frost')} stroke="#F9FCFF" strokeWidth="1.8" />
                        <path d={`M4 -16V-${h + 6} M36 -3V-${h}`} stroke="#F9FCFF" opacity=".82" strokeWidth="2" />
                        <path d={`M53 -15V-${h + 8}`} stroke="#7096D1" strokeWidth="3" />
                    </g>
                </g>
            ))}
            <g className="nev-trend">
                <path d={arrow} fill="#081F5C" transform="translate(2 6)" />
                <path d={arrow} fill={paint('cobalt')} stroke={paint('shine')} strokeWidth="2" />
                <path d="M45 235Q174 229 273 79L259 74 306 36" stroke="#D0E3FF" strokeWidth="2" />
                <circle cx="307" cy="36" r="10" fill="#F2F7FF" filter={paint('bloom')} />
                <circle cx="309" cy="34" r="3" fill="#F9FCFF" />
            </g>
        </>
    );
}

function AccountPortal({ paint }: { paint: Paint }) {
    const star = 'M0 -71Q5 -8 60 0Q5 8 0 71Q-5 8 -60 0Q-5 -8 0 -71Z';
    return (
        <g transform="translate(180 148)">
            <g transform="rotate(13)">
                <ellipse cx="11" rx="90" ry="120" stroke={paint('edge')} strokeWidth="30" />
                <ellipse cx="-4" rx="90" ry="120" stroke={paint('face')} strokeWidth="28" />
                <ellipse cx="-4" rx="104" ry="134" stroke={paint('shine')} strokeWidth="3" />
                <ellipse cx="-4" rx="79" ry="109" stroke="#F9FCFF" strokeWidth="2" />
            </g>
            <g className="nev-orbit">
                <ellipse rx="154" ry="48" stroke={paint('edge')} strokeWidth="1.8" />
                <circle cx="154" r="6" fill={paint('bead')} stroke="#F9FCFF" />
            </g>
            <path d={star} transform="translate(5 6)" fill={paint('edge')} />
            <path d={star} fill={paint('cobalt')} stroke={paint('shine')} strokeWidth="2" />
            <path d="M0 -71Q-5 -8 -60 0H0L60 0Q5 8 0 71Z" fill={paint('face')} opacity=".8" />
        </g>
    );
}

export function PanelVisual({ id }: { id: PanelId }) {
    const prefix = useId();
    const paint: Paint = name => `url(#${prefix}${name})`;
    const Graphic = {
        'npc-prog': CodeStack,
        'npc-dkv': DesignCurve,
        'npc-dm': GrowthChart,
        account: AccountPortal,
    }[id];

    return (
        <span className="nev-art" aria-hidden="true">
            <svg className="nev-object" viewBox="0 0 360 300" fill="none" strokeLinejoin="round" strokeLinecap="round">
                <GlassMaterials prefix={prefix} />
                <Graphic paint={paint} />
            </svg>
        </span>
    );
}
