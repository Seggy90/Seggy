# NUSANTARA WINGS — Merpati Rescue

Dalam delapan misi penyelamatan, kamu akan menerbangkan Merpati Amphib, Elang Bush, atau Garuda Cargo. Perhatikan bobot bahan bakar, angin samping, dan suhu mesin. Jika angin terlalu kencang, kamu bisa memilih teluk yang lebih terlindung untuk mendarat.

## Mulai bermain

1. [Unduh ZIP](https://github.com/Seggy90/Seggy/archive/refs/heads/main.zip), ekstrak seluruh isinya, lalu buka `nusantara-wings/game/index.html` di Chrome, Edge, atau Firefox dengan WebGL aktif.
2. Pilih **Flight school → Fly First Light with Instructor** untuk melihat contoh penerbangan. Gunakan **H** untuk bergantian dengan instruktur.
3. Lewati gerbang emas di ketinggian 150 m. Saat sasaran sudah dekat, turunkan pesawat ke 24–135 m dan tekan **Space** ketika tulisan **RELEASE NOW** muncul.
4. Setelah muatan tiba, ikuti indikator ke landasan. Aktifkan flap dan dekati landasan dengan kecepatan sekitar 34 m/s. Turunkan roda untuk landasan darat dan tarik roda untuk mendarat di air.

![Instrumen kokpit di jalur pendaratan](screenshots/02-cockpit-final.jpg)

## Kontrol

| Tombol | Fungsi |
| --- | --- |
| W / S | Tambah / kurangi tenaga mesin |
| ↑ / ↓ | Turunkan / naikkan hidung pesawat |
| ← / → | Miringkan pesawat ke kiri / kanan |
| A / D | Arahkan kemudi ekor ke kiri / kanan |
| Seret dengan tombol kiri mouse | Atur kemiringan dan arah hidung pesawat |
| G / F | Atur roda pendaratan / flap |
| Space | Lepaskan obat atau air |
| 1 / 2 | Pilih jalur langsung / alihkan ke teluk saat ada pilihan rute |
| C / H | Ganti kamera / aktifkan atau matikan instruktur |
| M | Aktifkan atau matikan suara |
| P atau Esc | Jeda atau lanjutkan |
| R | Ulangi misi |

Kredit dari penerbangan yang berhasil bisa digunakan di **Hangar** untuk membeli 18 peningkatan pesawat. **Logbook** mencatat nilai pendaratan terbaik dan 20 medali. Progres tersimpan di browser jika penyimpanan lokal tersedia.

## Menjalankan server lokal

Game memakai aset lokal dan bisa dimainkan tanpa internet. Jika browser membatasi akses berkas lokal, jalankan perintah berikut dari folder `nusantara-wings` dengan Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory game
```

Buka [localhost:8080](http://localhost:8080/). Gunakan alamat dan browser yang sama untuk melanjutkan progres.

## Isi proyek

- [game/](game/) memuat seluruh kode permainan, tampilan 3D, instrumen, kontrol, dan audio.
- [screenshots/](screenshots/) berisi empat tangkapan layar asli dari permainan.
- [main.ts](main.ts) dan [vendor/makefun-game.ts](vendor/makefun-game.ts) digunakan untuk menghasilkan paket kompetisi Make.fun. Keduanya tidak diperlukan untuk bermain.

Kode permainan menggunakan [lisensi MIT](LICENSE). Three.js disertakan bersama [lisensinya](game/vendor/THREE-LICENSE.txt).
