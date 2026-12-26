export type DivisionKey = 'dkv' | 'digital_marketer' | 'programmer';

export interface DivisionClassItem {
    name: string;
    path: string;
    focus: { id: string; en: string };
}

export interface NpcSpotlightMeta {
    id: 'npc-dkv' | 'npc-dm' | 'npc-prog';
    division: DivisionKey;
    layerKeys: string[];
    sceneBgSrc: string;
    spotX: string;
    spotY: string;
    hitboxClass: string;
    labelPositionClass: string;
    portraits: Array<{ src: string; alt: string }>;
    eyebrow: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    title: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    badge: { id: string; en: string };
    desc: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    classes: string[];
    classDetails: DivisionClassItem[];
    dialogSide: 'left' | 'right';
}

export const DIVISION_NPCS: NpcSpotlightMeta[] = [
    {
        id: 'npc-dkv',
        division: 'dkv',
        layerKeys: ['scholar-table'],
        sceneBgSrc: '/landing/login/dkv-scholar-bg.webp',
        spotX: '10%',
        spotY: '73%',
        hitboxClass: 'left-[3%] top-[58%] w-[15%] h-[36%]',
        labelPositionClass: '-top-8 left-1/2 -translate-x-1/2',
        portraits: [{ src: '/landing/login/npc/dkv-scholar.webp', alt: 'Senior DKV Illusionist' }],
        eyebrow: {
            id: { rpg: 'Divisi DKV · Mage & Illusionist', normal: 'Divisi Desain Komunikasi Visual' },
            en: { rpg: 'DKV Division · Mage & Illusionist', normal: 'Visual Communication Design' },
        },
        title: {
            id: { rpg: 'Apa Itu Illusionist?', normal: 'Tentang Divisi DKV' },
            en: { rpg: 'What Is an Illusionist?', normal: 'About Visual Design (DKV)' },
        },
        badge: { id: '4 Jalur Class', en: '4 Class Lines' },
        desc: {
            id: {
                rpg: 'Illusionist & Enchanter mengubah ide abstrak menjadi karya visual yang memikat. Lewat Visual Illusion (estetika), Color Enchantment (warna & tipografi), dan Crowd Charm, mereka memoles benteng party agar mempesona.',
                normal: 'Divisi DKV berfokus pada identitas visual, desain antarmuka (UI/UX), tipografi, ilustrasi, serta produksi konten kreatif dan animasi yang menarik perhatian audiens.',
            },
            en: {
                rpg: 'Illusionists & Enchanters turn abstract ideas into captivating visuals—wielding Visual Illusion, Color Enchantment, and Crowd Charm to make the party stronghold unforgettable.',
                normal: 'Visual Communication Design focuses on brand identity, UI/UX design, typography, illustration, and creative motion media.',
            },
        },
        classes: ['Apprentice', 'Scholar', 'Acolyte', 'Conjurer'],
        classDetails: [
            {
                name: 'Apprentice',
                path: 'Apprentice → Magus → Arcanist → Oracle',
                focus: {
                    id: 'Visual Design, Ilustrasi & Color Enchantment',
                    en: 'Visual Design, Illustration & Color Enchantment',
                },
            },
            {
                name: 'Scholar',
                path: 'Scholar → Wizard → Sage → Luminary',
                focus: {
                    id: 'Brand Identity, Tipografi & Konsep Visual',
                    en: 'Brand Identity, Typography & Visual Concept',
                },
            },
            {
                name: 'Acolyte',
                path: 'Acolyte → Cleric → Hierophant → Seraph',
                focus: {
                    id: 'UI/UX Design, Wireframe & Design System',
                    en: 'UI/UX Design, Wireframing & Design Systems',
                },
            },
            {
                name: 'Conjurer',
                path: 'Conjurer → Summoner → Astral → Paragon',
                focus: {
                    id: 'Motion Graphic, 3D & Creative Media',
                    en: 'Motion Graphics, 3D & Creative Media',
                },
            },
        ],
        dialogSide: 'right',
    },
    {
        id: 'npc-dm',
        division: 'digital_marketer',
        layerKeys: ['strategist'],
        sceneBgSrc: '/landing/login/dm-strategist-bg.webp',
        spotX: '60%',
        spotY: '72%',
        hitboxClass: 'left-[53%] top-[53%] w-[14%] h-[44%]',
        labelPositionClass: '-top-8 left-1/2 -translate-x-1/2',
        portraits: [{ src: '/landing/login/npc/dm-strategist.webp', alt: 'Senior Digital Marketer Strategist' }],
        eyebrow: {
            id: { rpg: 'Divisi Digital Marketer · Bard & Strategist', normal: 'Divisi Digital Marketing' },
            en: { rpg: 'Digital Marketer Division · Bard & Strategist', normal: 'Digital Marketing Division' },
        },
        title: {
            id: { rpg: 'Apa Itu Bard?', normal: 'Tentang Digital Marketer' },
            en: { rpg: 'What Is a Bard?', normal: 'About Digital Marketing' },
        },
        badge: { id: '4 Jalur Class', en: '4 Class Lines' },
        desc: {
            id: {
                rpg: 'Bard adalah juru cerita sekaligus ahli taktik pasar di dalam party. Dengan Persuasion Chant (copywriting), Eagle Eye (analitik & algoritma), dan Lure Target (ads & SEO), Bard menarik massa menuju benteng produk.',
                normal: 'Digital Marketer berperan membangun daya tarik audiens lewat copywriting, analitik tren, media sosial, iklan berbayar, SEO, dan strategi konversi penjualan.',
            },
            en: {
                rpg: 'Bards are the storytellers and market tacticians of the party—combining Persuasion Chant (copywriting), Eagle Eye (analytics & SEO), and Lure Target (ads & funnels) to bring audiences into the fortress.',
                normal: 'Digital Marketers drive audience growth through copywriting, trend analytics, social media, paid ads, SEO, and sales conversion funnels.',
            },
        },
        classes: ['Scout', 'Archer', 'Rogue', 'Brawler'],
        classDetails: [
            {
                name: 'Scout',
                path: 'Scout → Ranger → Pathfinder → Warden',
                focus: {
                    id: 'Social Media, Storytelling & Content Growth',
                    en: 'Social Media, Storytelling & Content Growth',
                },
            },
            {
                name: 'Archer',
                path: 'Archer → Marksman → Deadeye → Hawkeye',
                focus: {
                    id: 'Performance Ads, Targeting & Conversion Funnel',
                    en: 'Performance Ads, Targeting & Conversion Funnel',
                },
            },
            {
                name: 'Rogue',
                path: 'Rogue → Stalker → Nightshade → Wraith',
                focus: {
                    id: 'Growth Hacking, SEO & Strategi Kampanye Viral',
                    en: 'Growth Hacking, SEO & Viral Campaign Strategy',
                },
            },
            {
                name: 'Brawler',
                path: 'Brawler → Pugilist → Champion → Titan',
                focus: {
                    id: 'E-Commerce, Copywriting Closing & Penjualan',
                    en: 'E-Commerce, Sales Copywriting & Conversion',
                },
            },
        ],
        dialogSide: 'right',
    },
    {
        id: 'npc-prog',
        division: 'programmer',
        layerKeys: ['balcony-combined'],
        sceneBgSrc: '/landing/login/prog-balcony-bg.webp',
        spotX: '46%',
        spotY: '20%',
        hitboxClass: 'left-[34%] top-[8%] w-[24%] h-[23%]',
        labelPositionClass: 'top-full mt-1 left-1/2 -translate-x-1/2',
        portraits: [
            { src: '/landing/login/npc/prog-artificer.webp', alt: 'Senior Programmer Artificer' },
            { src: '/landing/login/npc/prog-architect.webp', alt: 'Senior Programmer Architect' },
        ],
        eyebrow: {
            id: { rpg: 'Divisi Programmer · Artificer & Architect', normal: 'Divisi Pemrograman & Rekayasa' },
            en: { rpg: 'Programmer Division · Artificer & Architect', normal: 'Software Engineering Division' },
        },
        title: {
            id: { rpg: 'Apa Itu Artificer?', normal: 'Tentang Programmer' },
            en: { rpg: 'What Is an Artificer?', normal: 'About Programmer' },
        },
        badge: { id: '6 Jalur Class', en: '6 Class Lines' },
        desc: {
            id: {
                rpg: 'Artificer & Architect adalah perakit sistem dari balik layar. Lewat System Summoning (membangun aplikasi dari kode), Bug Extermination (debugging), dan Fortress Defense (keamanan & server), mereka membangun benteng utama party.',
                normal: 'Programmer bertanggung jawab membangun fondasi sistem dan aplikasi—mulai dari web fullstack, frontend, backend, mobile real-time, DevOps, hingga keamanan siber.',
            },
            en: {
                rpg: 'Artificers & Architects forge the foundation from behind the scenes—wielding System Summoning (code), Bug Extermination (debugging), and Fortress Defense (security & servers) to build the party stronghold.',
                normal: 'Programmers build core applications and infrastructure—spanning fullstack web, frontend, backend, real-time mobile, DevOps, and cybersecurity.',
            },
        },
        classes: ['Warrior', 'Swordsman', 'Squire', 'Guard', 'Thief', 'Lancer'],
        classDetails: [
            {
                name: 'Warrior',
                path: 'Warrior → Berserker → Warlord → Conqueror',
                focus: {
                    id: 'Fullstack Web Core & Produksi',
                    en: 'Fullstack Web Core & Production',
                },
            },
            {
                name: 'Swordsman',
                path: 'Swordsman → Myrmidon → Blademaster → Sovereign',
                focus: {
                    id: 'Frontend Engineering & Interaksi UI',
                    en: 'Frontend Engineering & UI Speed',
                },
            },
            {
                name: 'Squire',
                path: 'Squire → Knight → Paladin → Templar',
                focus: {
                    id: 'Backend, Database & Arsitektur Server',
                    en: 'Backend, Database & Server Architecture',
                },
            },
            {
                name: 'Guard',
                path: 'Guard → Sentinel → Bulwark → Juggernaut',
                focus: {
                    id: 'DevOps, CI/CD & Cloud Infrastructure',
                    en: 'DevOps, CI/CD & Cloud Infrastructure',
                },
            },
            {
                name: 'Thief',
                path: 'Thief → Assassin → Phantom → Reaper',
                focus: {
                    id: 'Cybersecurity, Audit & Bug Hunting',
                    en: 'Cybersecurity, Audit & Bug Hunting',
                },
            },
            {
                name: 'Lancer',
                path: 'Lancer → Dragoon → Valkyrie → Centurion',
                focus: {
                    id: 'Mobile App & Real-Time Systems',
                    en: 'Mobile App & Real-Time Systems',
                },
            },
        ],
        dialogSide: 'right',
    },
];
