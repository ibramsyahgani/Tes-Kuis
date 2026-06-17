# Kuis Klasifikasi — Drag & Drop

Kuis interaktif sederhana berbasis web (HTML/CSS/JS murni, tanpa framework dan tanpa dependency eksternal). Peserta menyeret (atau klik) setiap item ke kotak kategori yang benar, lalu mendapat skor di akhir. Tidak ada penyimpanan data peserta — skor hanya ditampilkan di layar.

## Coba di lokal

Cukup buka `index.html` langsung di browser (double-click filenya), atau jalankan server statis ringan kalau mau:

```bash
npx serve .
```

## Menambah / mengubah soal

Semua konten soal ada di **`quizData.js`** — file lain (`index.html`, `style.css`, `script.js`) tidak perlu disentuh untuk sekadar ganti soal.

Format satu soal:

```js
{
  title: "Judul singkat",
  prompt: "Instruksi yang dilihat peserta",
  categories: ["Kategori A", "Kategori B", "..."],
  items: [
    { id: "id_unik", label: "Teks yang tampil", category: "Kategori A" },
    // ...
  ]
}
```

Mau lebih dari satu soal? Tinggal tambahkan blok baru lagi ke dalam array `quizData`. Aplikasi otomatis menampilkan progress dot dan "Soal X dari N" begitu ada lebih dari satu.

## Push ke GitHub

```bash
git init
git add .
git commit -m "Kuis klasifikasi drag and drop"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

Ganti `USERNAME/NAMA-REPO` dengan repo GitHub yang sudah kamu buat (boleh repo kosong, tanpa README).

## Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com) → **Add New Project**.
2. Pilih repo GitHub yang baru di-push.
3. Di bagian *Framework Preset*, pilih **Other** (ini situs statis, tidak perlu build command apa pun).
4. Klik **Deploy** — selesai dalam hitungan detik, dan kamu akan dapat URL publik (`namaproyek.vercel.app`).

Setiap kali kamu `git push` perubahan baru (misalnya nambah soal di `quizData.js`), Vercel otomatis re-deploy.

## Struktur file

```
index.html   → kerangka halaman
style.css    → semua styling
quizData.js  → ISI SOAL (yang paling sering diedit)
script.js    → logika kuis (drag-drop, klik, skor)
```
