export interface SeniorDialogueLine {
    speaker: { id: string; en: string };
    role: { id: string; en: string };
    portraitSrc: string;
    accent: 'crimson' | 'sapphire' | 'violet' | 'amber';
    text: { id: string; en: string };
}

const KIRITO_SPEAKER = { id: 'Artificer', en: 'Artificer' };
const KIRITO_ROLE = { id: 'Balkon · Programmer', en: 'Balcony · Programmer' };
const KIRITO_PORTRAIT = '/landing/login/npc/prog-artificer.webp';

const EUGEO_SPEAKER = { id: 'Architect', en: 'Architect' };
const EUGEO_ROLE = { id: 'Balkon · Programmer', en: 'Balcony · Programmer' };
const EUGEO_PORTRAIT = '/landing/login/npc/prog-architect.webp';

const FRIEREN_SPEAKER = { id: 'Illusionist', en: 'Illusionist' };
const FRIEREN_ROLE = { id: 'Meja Pojok · DKV', en: 'Corner Table · DKV' };
const FRIEREN_PORTRAIT = '/landing/login/npc/dkv-scholar.webp';

const GEN_SPEAKER = { id: 'Bard', en: 'Bard' };
const GEN_ROLE = { id: 'Meja Bar · Digital Marketer', en: 'Main Bar · Digital Marketer' };
const GEN_PORTRAIT = '/landing/login/npc/dm-strategist.webp';

export const SENIOR_CLASS_DIALOGUES: Record<string, SeniorDialogueLine[]> = {
    // ── PROGRAMMER DIVISION (Artificer / Kirito & Architect / Eugeo banter) ──
    warrior: [
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Warrior, ya? Jalur klasik buat yang suka pegang kendali penuh dari depan sampai belakang. Aku sendiri dulu mulai dari gaya begini.”',
                en: '“Warrior, huh? The classic front-to-back brawler. Funny enough, that’s pretty close to how I started out.”',
            },
        },
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Eh, balik lagi ke Warrior? Tuh kan, dia sampai senyum-senyum sendiri di sebelahku—katanya mata kamu dari tadi emang ngincer jalur ini.”',
                en: '“Back to Warrior already? Look at him grinning beside me—he swears you’ve had your eyes on this one from the start.”',
            },
        },
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Hei, jangan buka kartu dong. Tapi jujur aja, kalau udah klik sama Warrior, biasanya nggak bakal nyesel pas ketemu Boss pertama.”',
                en: '“Hey, don’t call me out like that. Still, once Warrior clicks for someone, they rarely regret it when the first Boss shows up.”',
            },
        },
    ],
    swordsman: [
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Swordsman itu soal presisi tiap gerakan. Satu pixel meleset aja rasanya udah ganjel banget—mirip orang yang tiap hari ngurus detail.”',
                en: '“Swordsman is all about crisp precision. Even a single pixel out of place feels off—takes a sharp eye to appreciate.”',
            },
        },
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Balik ke Swordsman lagi? Hati-hati, sekali jatuh cinta sama animasi mulus dan antarmuka cepat, kamu bakal susah berhenti nyari celah visual.”',
                en: '“Circling back to Swordsman? Careful—once you fall for silky motion and snappy interfaces, you’ll critique every screen you touch.”',
            },
        },
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Haha, dia ngomong gitu tapi tiap aku nunjukin halaman baru, dia juga yang paling heboh nyobain klik sana-sini.”',
                en: '“He talks tough, yet every time I finish a new interface, he’s the first one spam-clicking every button on it.”',
            },
        },
    ],
    squire: [
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Squire jarang cari panggung, tapi kalau benteng data mereka runtuh, satu Tavern bisa ikut panik. Tenang, rapi, dan susah ditembus.”',
                en: '“Squires rarely chase the spotlight, yet if their data fortress cracks, the whole Tavern feels it. Calm, tidy, and hard to breach.”',
            },
        },
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Nengok ke Squire lagi, ya? Aku akui sih, enak banget kerja bareng orang yang database dan arsitekturnya sekuat perisai.”',
                en: '“Checking Squire again? I’ll admit, nothing beats teaming up with someone whose backend feels like an unbreakable shield.”',
            },
        },
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Tuh dengar sendiri. Kalau kamu tipe yang suka struktur rapi di balik layar, meja ini pasti bakal rame cerita.”',
                en: '“You heard him. If you love clean architecture humming quietly behind the scenes, we’ll have plenty to talk about.”',
            },
        },
    ],
    guard: [
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Guard! Jujur aja, mereka penyelamat paling nyata pas malam deploy. Waktu yang lain udah keringat dingin, Guard cuma ngopi santai.”',
                en: '“Guard! Honestly, the real lifesavers on deployment night. While everyone else sweats, a Guard just sips their coffee.”',
            },
        },
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Kamu balik ngecek Guard lagi? Kayaknya kamu udah kebayang ya serunya jaga server tetap nyala tanpa drama.”',
                en: '“Back for another look at Guard? Sounds like you’re picturing the quiet thrill of keeping every service alive without drama.”',
            },
        },
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Asal jangan lupa tidur aja. Kadang anak Guard terlalu betah mantau log sampai lupa kalau matahari udah naik.”',
                en: '“Just remember to sleep. Guards have a habit of watching live logs until sunrise without realizing it.”',
            },
        },
    ],
    thief: [
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Ooh, Thief. Bukan buat nyuri beneran ya—tapi justru buat nyari celah sebelum penyusup beneran nemu duluan. Keren sih auranya.”',
                en: '“Ooh, Thief. Not for actual looting—for spotting cracks before real intruders do. Gotta admit, the vibe is pretty cool.”',
            },
        },
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Mampir ke Thief lagi? Minggu lalu aku sempat kaget gara-gara laporan audit celah mereka—detail banget, nggak ada yang lolos.”',
                en: '“Stopping by Thief again? Their audit notes caught me off guard last week—not a single loose bolt got past them.”',
            },
        },
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Kalau kamu suka mikir ‘gimana caranya bikin sistem ini jebol?’, kayaknya kamu bakal betah banget di sini.”',
                en: '“If your first instinct on any app is ‘wonder how I could break this?’, you’re going to feel right at home.”',
            },
        },
    ],
    lancer: [
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Lancer itu serba cepat—notifikasi, sinkronisasi langsung, semuanya jalan barengan tanpa nunggu halaman di-refresh.”',
                en: '“Lancer is pure velocity—live updates, instant sync, everything moving together without waiting for a page reload.”',
            },
        },
        {
            speaker: KIRITO_SPEAKER,
            role: KIRITO_ROLE,
            portraitSrc: KIRITO_PORTRAIT,
            accent: 'crimson',
            text: {
                id: '“Balik ke Lancer lagi? Emang bikin nagih sih lihat dua layar berubah barengan dalam hitungan milidetik.”',
                en: '“Back to Lancer? It really is addictive watching two screens update in lockstep within milliseconds.”',
            },
        },
        {
            speaker: EUGEO_SPEAKER,
            role: EUGEO_ROLE,
            portraitSrc: EUGEO_PORTRAIT,
            accent: 'sapphire',
            text: {
                id: '“Cuma satu pesan dari kami: siap-siap aja ketagihan ngejar latensi sekecil mungkin.”',
                en: '“Just one fair warning from us: once you start chasing lower latency, it’s hard to stop.”',
            },
        },
    ],

    // ── DKV DIVISION (Illusionist / Frieren dry, calm banter) ──
    apprentice: [
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Apprentice... menarik. Dulu orang butuh berbulan-bulan buat eksperimen visual, sekarang kalian meraciknya bareng sihir teknologi modern.”',
                en: '“Apprentice... intriguing. Visual experiments used to take months; now you weave them alongside modern tech.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Oh, kamu membuka halaman Apprentice lagi. Tidak perlu terburu-buru—grimoire yang bagus memang sering dilihat dua kali.”',
                en: '“Oh, back to Apprentice again. No rush—a good grimoire is usually worth a second look.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Kalau kamu penasaran bagaimana ilusi dan kecerdasan buatan bisa menyatu tanpa kehilangan rasa, jalur ini cukup menyenangkan.”',
                en: '“If you’re curious how illusion and intelligence blend without losing soul, this path can be surprisingly fun.”',
            },
        },
    ],
    scholar: [
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Scholar itu tenang. Mereka suka mengumpulkan cerita di balik warna, huruf, dan simbol sampai semuanya punya makna sendiri.”',
                en: '“Scholars are quiet folk. They gather the stories behind color, type, and symbols until every piece speaks for itself.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Kembali ke Scholar? Hmm, aku bisa paham. Rasanya menenangkan saat semua elemen visual tersusun dengan alasan yang jelas.”',
                en: '“Returning to Scholar? Hmm, I get it. There’s a quiet comfort when every visual choice has a clear reason.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Sepuluh tahun berlalu pun, identitas visual yang diriset dengan sabar biasanya tetap diingat orang.”',
                en: '“Even ten years later, a visual identity crafted with patience is the one people still remember.”',
            },
        },
    ],
    acolyte: [
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Acolyte selalu memikirkan orang yang memakai karyanya. Kadang sihir paling hebat itu yang membuat pengguna merasa nyaman tanpa sadar.”',
                en: '“Acolytes always think of the person using their craft. Sometimes the finest magic is comfort you barely notice.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Melihat Acolyte lagi, ya? Kamu tipe yang langsung resah kalau melihat tombol berantakan atau teks sulit dibaca, benar kan?”',
                en: '“Looking at Acolyte again? You’re the type who quietly winces at cluttered buttons and unreadable text, aren’t you?”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Tidak apa-apa, sifat seperti itu justru langka. Banyak petualang terlalu sibuk pamer sampai lupa membuat jalannya enak dilalui.”',
                en: '“That’s a rare trait. Too many travelers chase spectacle and forget to make the road pleasant to walk.”',
            },
        },
    ],
    conjurer: [
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Conjurer... ah, yang ini paling mencolok. Ilustrasi bergerak, dunia interaktif—rasanya seperti membuka buku cerita yang tiba-tiba hidup.”',
                en: '“Conjurer... ah, the liveliest one. Living illustrations and interactive worlds—like opening a storybook that breathes.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Balik lagi ke Conjurer? Senyum kecilmu kelihatan, lho. Memang susah menolak sesuatu yang bisa bikin layar terasa hidup.”',
                en: '“Back at Conjurer? I caught that little smile. Hard to resist bringing a whole screen to life.”',
            },
        },
        {
            speaker: FRIEREN_SPEAKER,
            role: FRIEREN_ROLE,
            portraitSrc: FRIEREN_PORTRAIT,
            accent: 'violet',
            text: {
                id: '“Ambil waktumu saja. Tapi kalau kamu suka bikin orang berhenti scroll cuma buat mengagumi gerak visualnya, ini tempatnya.”',
                en: '“Take your time. Though if you love making people pause just to admire motion, this is the spot.”',
            },
        },
    ],

    // ── DIGITAL MARKETER DIVISION (Bard / Gen witty smooth banter) ──
    archer: [
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Aha, Archer! Nggak buang-buang panah, nggak buang-buang budget—sekali bidik langsung kena audiens yang tepat. Manis banget, kan?”',
                en: '“Aha, Archer! No wasted arrows, no wasted budget—one clean shot right to the right audience. Pretty sweet, right?”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Lho, balik lagi ke Archer? Udah ketebak sih dari cara kamu scroll pelan tadi—kamu suka angka yang jelas dan tepat sasaran.”',
                en: '“Whoa, back to Archer? I called it from how slowly you scrolled—you love crisp numbers and bullseyes.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Serunya jadi Archer itu pas lihat grafik konversi naik pelan-pelan... rasanya lebih nagih dari minuman di bar ini.”',
                en: '“The rush of watching a conversion chart climb after tuning a campaign beats anything served at this bar.”',
            },
        },
    ],
    scout: [
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Scout ini mata-matanya pasar. Sebelum tren meledak di mana-mana, biasanya anak Scout udah duluan mencium aromanya.”',
                en: '“Scouts are the eyes of the market. Before a trend blows up anywhere, a Scout’s already caught the scent.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Balik ngintip Scout lagi? Jujur deh, kamu emang suka penasaran kenapa satu topik tiba-tiba viral sementara yang lain tenggelam.”',
                en: '“Peeking at Scout again? Admit it—you love figuring out why one topic explodes while another vanishes.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Organik itu sabar-sabar memuaskan. Begitu kata kuncinya nangkring di atas, pengunjung datang sendiri tanpa dipanggil.”',
                en: '“Organic growth takes patience, sure—but once your keywords sit on top, crowds walk right through the door on their own.”',
            },
        },
    ],
    rogue: [
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Hehe, Rogue! Favoritku buat main psikologi audiens—bikin pesan otomatis yang datang di momen pas sampai orang mikir ‘kok tau aja sih?’”',
                en: '“Hehe, Rogue! My personal favorite for reading people—automated messages timed so well folks wonder how you knew.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Mampir lagi ke Rogue? Hati-hati, kalau udah jago baca alur funnel dan retensi, kamu bakal susah berhenti menganalisis setiap promo.”',
                en: '“Back at Rogue? Careful—once you master funnels and retention, you’ll start dissecting every promo you ever receive.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Narik orang datang itu satu hal, bikin mereka betah balik lagi... nah, di situ seninya Rogue.”',
                en: '“Getting folks in the door is one thing; making them happily come back—that’s where a Rogue shines.”',
            },
        },
    ],
    brawler: [
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Brawler langsung to the point! Copywriting nendang, alur checkout sat-set—nggak ada cerita pelanggan kabur di detik terakhir.”',
                en: '“Brawler gets straight to the punch! Sharp copy, frictionless checkout—no customer slipping away at the last second.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Eh, scroll balik ke Brawler? Kelihatan banget nih jiwa eksekutornya—suka lihat hasil nyata langsung pecah telur.”',
                en: '“Scrolling back to Brawler? I can feel that closer energy—nothing beats watching real conversions ring in.”',
            },
        },
        {
            speaker: GEN_SPEAKER,
            role: GEN_ROLE,
            portraitSrc: GEN_PORTRAIT,
            accent: 'amber',
            text: {
                id: '“Satu kalimat yang pas kadang lebih ampuh dari sepuluh poster. Kalau kamu suka tantangan itu, ayo ngobrol banyak nanti.”',
                en: '“One punchy line can outperform ten banners. If that kind of challenge gets you going, we’ll get along great.”',
            },
        },
    ],
};

export function pickSeniorDialogue(slug: string, visitCount: number): SeniorDialogueLine | null {
    const lines = SENIOR_CLASS_DIALOGUES[slug];
    if (!lines || lines.length === 0) return null;
    const idx = Math.max(0, visitCount - 1) % lines.length;
    return lines[idx];
}
