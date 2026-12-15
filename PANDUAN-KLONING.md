# Panduan Kloning & Instalasi PANDAWA Billing

Panduan ini untuk memasang **salinan mandiri** aplikasi ini pada usaha lain (mis. teman sesama RT/RW Net).
Setiap usaha harus punya salinan sendiri: spreadsheet, project Apps Script, sesi, kredensial router, dan user sendiri.

> **Jangan** memakai deployment yang sama untuk dua usaha. Semua data pelanggan berada di satu spreadsheet,
> dan izin user hanya per menu (bukan per data), sehingga data antar usaha akan tercampur dan saling terlihat.

---

## 1. Prasyarat

| Kebutuhan | Keterangan |
|---|---|
| Akun Google | Pemilik data & eksekusi script (`executeAs: USER_DEPLOYING`) |
| Spreadsheet | Database aplikasi (Users, Data_PSB, Tiket_PSB, Billing, dst.) |
| Project Apps Script | Terhubung ke spreadsheet tersebut |
| Node.js + npm | Hanya jika memakai `clasp` / `build-github.js` |
| `clasp` | `npm install -g @google/clasp`, lalu `clasp login` |
| Akun GitHub | Opsional, untuk menghosting `index.html` / `daftar.html` versi statis |
| Akses MikroTik | Host REST, user, dan password router miliknya |

---

## 2. Salin Spreadsheet

1. Buka spreadsheet sumber → **File → Make a copy**.
2. Simpan di Drive akun Google miliknya.
3. Hapus data contoh bila ada (isi sel mulai baris 2), **kecuali** header.
4. Sheet `Users` boleh dikosongkan; akun `superadmin` default akan dibuat otomatis saat pertama dipakai.

---

## 3. Buat Project Apps Script

Cara termudah (bound script):

1. Buka spreadsheet salinan → **Extensions → Apps Script**.
2. Project baru ini otomatis terhubung ke spreadsheet tersebut.
3. Salin seluruh isi folder proyek ini (`.js`, `.html`, `appsscript.json`) ke project baru.

Dengan `clasp`:

```bash
cd "/path/ke/PANDAWA WIFI/Project ISP Pandawa"
clasp create --type sheets --title "PANDAWA Billing - Usaha X"
# catat scriptId di .clasp.json
clasp push
```

Pastikan `appsscript.json` berisi:

```json
"webapp": {
  "executeAs": "USER_DEPLOYING",
  "access": "ANYONE_ANONYMOUS"
}
```

`ANYONE_ANONYMOUS` diperlukan karena login memakai akun aplikasi sendiri, bukan akun Google.

---

## 4. Deploy Web App

1. Di editor Apps Script: **Deploy → New deployment**.
2. Pilih **Web app**.
3. **Execute as**: `Me` (pemilik).
4. **Who has access**: `Anyone`.
5. Klik **Deploy**, lalu salin URL `/exec`.

URL inilah yang dibagikan ke user aplikasi.

---

## 5. Isi Konfigurasi Wajib (Script Properties)

Di editor Apps Script: **⚙ Project Settings → Script Properties**.

| Property | Isi | Wajib |
|---|---|---|
| `MT_HOST` | URL REST MikroTik, mis. `http://192.168.88.1/rest` atau alamat publiknya | Untuk fitur MikroTik |
| `MT_USER` | User API MikroTik | Untuk fitur MikroTik |
| `MT_PASS` | Password API MikroTik | Untuk fitur MikroTik |
| `PSB_DEFAULT_PASSWORD` | Password default PPPoE pelanggan baru | Wajib sebelum form PSB dipakai |

Alternatif:
- Kredensial MikroTik bisa diisi lewat menu **MikroTik API** di aplikasi.
- Password default PSB bisa diisi lewat kartu **Pengaturan PSB** di menu PSB.

Jangan menaruh kredensial ke dalam file kode.

---

## 6. Login Pertama

1. Buka URL `/exec`.
2. Login: `superadmin` / `superadmin`.
3. Aplikasi akan menampilkan layar **Wajib Ganti Password**. Isi password baru (min. 8 karakter).
4. Setelah berhasil, sesi lama dicabut dan sesi baru diterbitkan.

Akun default hanya dibuat bila sheet `Users` kosong. Bila akun dihapus dan sheet dibuat ulang, akun default muncul lagi dan wajib diganti lagi.

---

## 7. Buat User

Menu **User & Role** (`sec-users`):

| Role | Guna |
|---|---|
| Super Admin | Akses penuh, termasuk hapus user |
| Admin | Sesuai permission menu yang dicentang |
| Teknisi | Sesuai permission (mis. PSB, Ticketing, Infra) |
| Staff | Sesuai permission |
| Guest | Hanya lihat, tidak bisa menyimpan |

Buat akun terpisah untuk setiap orang. Jangan berbagi akun `superadmin`.

---

## 8. GitHub Pages (Opsional)

Hanya bila ingin aplikasi tampil sebagai halaman statis:

1. Fork/clone repo `pandawa-app` miliknya sendiri.
2. Ganti endpoint di `build-github.js` dan `daftar.html`:
   ```js
   const GAS_API_URL = "https://script.google.com/macros/s/URL_DEPLOYMENT_BARU/exec";
   ```
3. Jalankan:
   ```bash
   node build-github.js
   cd "/path/ke/pandawa-app"
   git add . && git commit -m "setup endpoint" && git push
   ```
4. Aktifkan **Settings → Pages** (branch `main`, folder root).

Formulir pendaftaran publik (`daftar.html`) juga harus menunjuk ke URL deployment yang benar.

---

## 9. Memperbarui Kode di Kemudian Hari

```bash
cd "/path/ke/PANDAWA WIFI/Project ISP Pandawa"
git pull                      # ambil kode terbaru (jika memakai repo)
clasp push                    # kirim ke project Apps Script
clasp deploy -i <ID_DEPLOYMENT> -d "Update ..."
node build-github.js          # bila memakai GitHub Pages
cd "/path/ke/pandawa-app" && git add . && git commit -m "update" && git push
```

**Catatan:** `clasp push` mengirim file, tetapi URL `/exec` yang dibagikan hanya memakai versi deployment.
Selalu jalankan `clasp deploy -i <ID_DEPLOYMENT>` agar perubahan aktif di URL yang sama.

---

## 10. Checklist Keamanan

- [ ] Password `superadmin` sudah diganti (layar wajib ganti password).
- [ ] Kredensial MikroTik diisi di Script Properties, bukan di kode.
- [ ] `PSB_DEFAULT_PASSWORD` diisi.
- [ ] Setiap pegawai punya akun sendiri.
- [ ] Deployment: *Execute as Me*, *Who has access: Anyone*.
- [ ] Spreadsheet tidak dibagikan ke publik.
- [ ] Password awal dikirim lewat jalur pribadi (WA/email pribadi), bukan grup.
- [ ] Token tiket klien (64 hex) tidak dipublikasikan.

---

## 11. Batasan yang Perlu Diketahui

- Aplikasi bersifat **single-tenant**: satu deployment = satu usaha.
- IP pengunjung tidak tersedia di Apps Script, sehingga pembatasan formulir publik memakai rate limit per nomor WA/token dan global.
- Kuota Apps Script mengikuti akun pemilik script.
- Sesi login berlaku 12 jam; setelah itu user diminta login ulang.
- Akun default hanya dibuat saat sheet `Users` kosong.

---

## 12. Troubleshooting

| Gejala | Penyebab umum |
|---|---|
| Halaman login tidak muncul | Deployment access bukan `Anyone`, atau file belum di-push |
| `AUTH: Sesi login tidak valid` | Token kedaluwarsa/dicabut; login ulang |
| `Password default PPPoE belum dikonfigurasi` | `PSB_DEFAULT_PASSWORD` belum diisi |
| `Konfigurasi MikroTik belum lengkap` | `MT_HOST`/`MT_USER`/`MT_PASS` belum diisi |
| Form daftar tidak bisa kirim | Rate limit tercapai atau endpoint `GAS_API_URL` masih menunjuk deployment lama |
| Data tidak muncul di URL `/exec` | Setelah `clasp push`, belum `clasp deploy` |
