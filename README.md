# Buku Kucing

App web peribadi untuk profil, foto dan rekod kesihatan kucing. Data disimpan dalam telefon (IndexedDB). Jika log masuk, data disegerak dengan ahli rumah melalui Neon.

- `index.html`, `style.css`, `app.js`: app
- `kaca.css`: gaya kaca, dimuat selepas `style.css`. Buang pautannya untuk kembali ke rupa asal
- `cat.js`: lukisan kucing ikut warna bulu
- `i18n.js`: terjemahan English. Teks baru dalam kod ditulis `tr('teks BM')` dan ditambah di sini
- `cloud.js`: log masuk, rumah keluarga dan segerak
- `db/schema.sql`: jadual dan peraturan akses di Neon
- `sw.js`: guna tanpa internet. Tukar nombor `V` setiap kali fail lain diubah.
