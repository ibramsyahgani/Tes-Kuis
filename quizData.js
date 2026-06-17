/* ============================================================
   QUIZ DATA
   ------------------------------------------------------------
   Setiap exercise punya:
   - title      : judul singkat soal
   - prompt     : instruksi yang dilihat peserta
   - categories : daftar nama kotak kategori (urutan tampil)
   - items      : daftar akun/istilah, masing-masing dengan
                  kategori yang benar

   Mau tambah soal baru? Copy satu blok exercise di bawah,
   ganti title/prompt/categories/items-nya, lalu tambahkan
   sebagai elemen baru ke array quizData.
   ============================================================ */

const quizData = [
  {
    title: "Klasifikasi Akun",
    prompt: "Seret setiap akun ke kategori laporan keuangan yang tepat.",
    categories: [
      "Aset Lancar",
      "Aset Tidak Lancar",
      "Utang Jangka Pendek",
      "Utang Jangka Panjang",
      "Ekuitas"
    ],
    items: [
      { id: "properti",      label: "Properti",      category: "Aset Tidak Lancar" },
      { id: "persediaan",    label: "Persediaan",     category: "Aset Lancar" },
      { id: "obligasi",      label: "Obligasi",       category: "Utang Jangka Panjang" },
      { id: "cadangan_laba", label: "Cadangan Laba",  category: "Ekuitas" },
      { id: "piutang_usaha", label: "Piutang Usaha",  category: "Aset Lancar" },
      { id: "merk_dagang",   label: "Merk Dagang",    category: "Aset Tidak Lancar" },
      { id: "utang_gaji",    label: "Utang Gaji",     category: "Utang Jangka Pendek" },
      { id: "utang_usaha",   label: "Utang Usaha",    category: "Utang Jangka Pendek" }
    ]
  }
];
