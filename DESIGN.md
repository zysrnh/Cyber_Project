# DESIGN.md — Cyber_Project Design System

Dokumen ini mengunci sistem desain (tema, palet warna, tipografi, spacing, dan komponen dasar) untuk seluruh aplikasi **Cyber_Project**. Setelah **Langkah 0** selesai, tema **tidak diubah lagi**; seluruh halaman pada Langkah 1–6 wajib memakai token dan komponen dari sistem ini.

---

## 1. Arah Visual

- **Karakter:** Clean, tenang, elegan, *fantasy* dewasa (terinspirasi halaman *Coming Soon* bergaya kabut/mist).
- **Komposisi:** Whitespace lega, layout simetris, garis tipis berornamen diamond kecil di tengah, radius halus (`4px–8px`), border `1px` warna *muted*, dan bayangan (*shadow*) sangat halus.
- **Dual Mode (RPG vs Normal):** Tampilan visual, warna, dan komponen identik di kedua mode; yang berubah hanya teks label.
- **Halaman Login:** Menggunakan efek paralaks kabut halus (*multi-layer CSS mist*) berbasis palet tanpa gambar eksternal, judul *Cinzel* di tengah, divider diamond, dan form minimal.

---

## 2. Palet Warna (Wajib & Final)

Seluruh warna aplikasi hanya berasal dari 6 warna inti berikut beserta *tint/shade* netral yang diturunkan darinya:

| Token | Hex | Peran Utama |
| :--- | :--- | :--- |
| `--color-primary` | `#477495` | Tombol utama, link aktif, heading penting |
| `--color-secondary` | `#63A3B4` | State hover, progress bar, elemen info |
| `--color-muted` | `#92ABB1` | Border, divider, teks sekunder, nuansa mist |
| `--color-accent` | `#CC6058` | CTA penting, sorotan EXP, notifikasi, aksi bahaya |
| `--color-deep-accent` | `#8B4263` | State spesial: *Boss Battle* / *Class Upgrade* |
| `--color-ink` | `#51395B` | Teks utama, footer, area gelap |

### Turunan Neutral Mist (Light Mode)
- `--color-bg`: `#F2F6F8` (latar terang kebiruan-keabuan seperti kabut)
- `--color-surface`: `#FAFDFE` (kartu, panel, modal, tabel)
- `--color-surface-alt`: `#E8EFF3` (header tabel, hover baris, area sekunder)
- `--color-ink-strong`: `#34233C` (teks judul/kontras tinggi, turunan gelap `#51395B`)
- `--color-text-muted`: `#556D75` (teks deskripsi/sekunder yang tetap memenuhi kontras WCAG AA)
- `--color-border`: `rgba(146, 171, 177, 0.45)` (border `1px` halus dari `#92ABB1`)

---

## 3. Tipografi

Semua font dipasang lokal via `@fontsource` (tanpa CDN eksternal):

| Peran | Font Family | Gaya & Penggunaan |
| :--- | :--- | :--- |
| **Heading / Judul Halaman** | `Cinzel`, Georgia, serif | `uppercase`, `letter-spacing: 0.08em–0.14em`, bobot `600/700` |
| **Angka Besar & Aksen Display** | `Cormorant Garamond`, Georgia, serif | Stat, angka EXP, level, judul kartu penting |
| **Body, Tabel, Form, UI Kecil** | `Inter`, system-ui, sans-serif | Teks bacaan, label form, sel tabel, tombol (`13px–15px`) |

### Skala Ukuran Konsisten
- `display-lg`: `2rem` (32px) — judul halaman Login / hero stat
- `heading-lg`: `1.375rem` (22px) — judul halaman utama (`Cinzel`, uppercase)
- `heading-md`: `1.0625rem` (17px) — judul section / card (`Cinzel`, uppercase)
- `stat-num`: `1.75rem` (28px) — angka EXP / metrik (`Cormorant Garamond`)
- `body`: `0.875rem` (14px) — teks standar (`Inter`)
- `caption`: `0.75rem` (12px) — keterangan form, waktu, sub-info (`Inter`)

---

## 4. Spacing, Radius & Elevasi

- **Skala Spacing:** Kelipatan `4px` / `8px` (`4, 8, 12, 16, 24, 32, 48, 64`).
- **Border Radius:** `4px` (input, tombol kecil), `6px` (tombol standar, badge fungsional), `8px` (card, modal, tabel wrapper).
- **Border:** `1px solid var(--color-border)`.
- **Shadow:** Sangat halus, misal `0 2px 10px rgba(81, 57, 91, 0.05)` untuk card dan `0 10px 30px rgba(81, 57, 91, 0.10)` untuk modal.

---

## 5. Aturan Anti-Slop

1. **Dilarang** pill/badge bulat dengan teks tidak jelas atau sekadar dekoratif.
2. **Dilarang** label/tulisan tanpa fungsi (tagline acak, *"Beta"*, *"Welcome adventurer!"*, dll).
3. **Dilarang** emoji dan icon dekoratif. Hanya gunakan icon fungsional dari `lucide-react` dengan ukuran konsisten (`16px` di tombol/menu, `18px–20px` di header).
4. **Dilarang** gradient blob mencolok, glow neon, shadow tebal, glassmorphism berlebihan, dan animasi berisik.
5. **Semua teks** harus singkat, jelas fungsinya, dan memenuhi kontras **WCAG AA**.

---

## 6. Daftar Komponen Dasar (`resources/js/Components/ui/`)

1. `Button.tsx` — varian `primary`, `secondary`, `ghost`, `accent` (opsional untuk aksi bahaya/penting), ukuran `sm | md | lg`, state `disabled` & `loading`.
2. `Input.tsx` — label, input teks/password/file, teks error, teks bantuan.
3. `Select.tsx` — label, dropdown terstandarisasi, teks error.
4. `Card.tsx` — kontainer permukaan kabut bersih dengan opsi `title` (`Cinzel`), `action`, dan padding terstandar.
5. `Table.tsx` — tabel responsif dengan header halus, zebra/hover lembut, dan empty state rapi.
6. `Modal.tsx` — dialog konfirmasi/form dengan backdrop kabut tenang dan tombol tutup fungsional.
7. `Tabs.tsx` — navigasi tab datar dengan indikator garis bawah `#477495`.
8. `ProgressBar.tsx` — garis tipis (`6px–8px`), flat, tanpa glow, warna `#63A3B4` (atau `#CC6058` / `#8B4263` untuk state khusus).
9. `Divider.tsx` — garis horizontal `1px` `#92ABB1` dengan ornamen diamond kecil di tengah.
