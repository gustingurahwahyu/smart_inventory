# 📚 Setup Guide - Smart Inventory Next.js + Supabase

Panduan lengkap untuk setup Smart Inventory dari Laravel ke Next.js dengan Supabase.

## ✅ Prerequisites

Sebelum mulai, pastikan Anda memiliki:
- [ ] Node.js 18+ (`node --version`)
- [ ] npm 9+ (`npm --version`)
- [ ] Akun Supabase gratis (https://supabase.com)
- [ ] Git (untuk versi control)

## 🚀 Quick Start (5 menit)

### 1. Clone atau Download Project
```bash
cd c:\Users\Aorus\Desktop\dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Supabase

#### Step 1: Create Supabase Account & Project
1. Buka https://supabase.com
2. Sign up / Log in dengan email
3. Klik "New project"
4. Isi form:
   - Name: `smart-inventory` (atau nama apapun)
   - Database password: Buat password yang kuat
   - Region: Pilih yang paling dekat dengan lokasi Anda
5. Tunggu project selesai dibuat (±2 menit)

#### Step 2: Create Database Tables
1. Buka project Supabase yang baru dibuat
2. Di sidebar, klik "SQL Editor"
3. Klik tombol "+ New Query"
4. Copy-paste seluruh isi dari file `SUPABASE_SCHEMA.sql`
5. Klik tombol "Run" (atau Ctrl+Enter)
6. Tunggu query selesai (akan ada notifikasi hijau)

Jika ada error, cek:
- Pastikan tidak ada typo
- Pastikan Anda copy seluruh file
- Coba refresh page dan ulangi

#### Step 3: Get API Keys
1. Di sidebar, klik "Settings"
2. Klik tab "API"
3. Copy nilai berikut:
   - **Project URL** (di bagian "Project URL") → Untuk `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon Key** (di bagian "Project API keys" → "anon public") → Untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Jangan share keys ini ke publik!

### 4. Setup Environment Variables
1. Buka file `.env.local` di root project
2. Replace dengan credentials dari Supabase:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_long_key_here
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_RFID_SECRET_KEY=optional_key_for_rfid
```

3. Save file

### 5. Run Development Server
```bash
npm run dev
```

Output akan seperti:
```
▲ Next.js 14.0.0
  - Local:        http://localhost:3000
  - Environments: .env.local
```

4. Buka browser ke http://localhost:3000

### 6. Create Test User (Optional)
1. Di app, klik "Daftar di sini"
2. Masukkan:
   - Email: `test@example.com`
   - Password: `test123456`
   - Confirm password: `test123456`
3. Klik "Daftar"
4. Login dengan credentials tersebut

✅ **Setup selesai!** Aplikasi sudah ready to use.

---

## 🔑 Environment Variables Explained

| Variable | Deskripsi | Contoh |
|----------|-----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL Supabase project | `https://abc123.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | API key publik untuk client | `eyJhbGc...` |
| `NEXT_PUBLIC_API_URL` | API base URL | `http://localhost:3000` |
| `NEXT_PUBLIC_RFID_SECRET_KEY` | Secret key untuk RFID device | `optional` |

> Variables dengan prefix `NEXT_PUBLIC_` visible di browser. Jangan masukkan secrets di sini!

---

## 📊 Database Schema Overview

### Table: `barang` (Inventory Items)
```
id              → Auto-increment primary key
uid             → Unique RFID identifier
nama_barang     → Item name
kategori        → Category (nullable)
status          → 'ADA' or 'KELUAR' (default: 'ADA')
last_seen       → Last scan timestamp
created_at      → Created timestamp
updated_at      → Updated timestamp
```

### Table: `log_barang` (Activity Log)
```
id              → Auto-increment primary key
barang_id       → Foreign key to barang
uid             → RFID identifier
aksi            → 'MASUK' or 'KELUAR'
waktu           → Activity timestamp
created_at      → Created timestamp
updated_at      → Updated timestamp
```

---

## 🔐 Security Best Practices

1. **Never share API keys** - Keys di `.env.local` hanya untuk development
2. **Enable RLS** - Row Level Security sudah aktif di Supabase
3. **Use strong passwords** - Database password minimal 12 karakter
4. **Rotate keys regularly** - Jika keys ter-expose, regenerate dari Supabase

---

## 🚀 Deployment ke Vercel

### Step 1: Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/smart-inventory.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy ke Vercel
1. Buka https://vercel.com/new
2. Login dengan GitHub
3. Pilih repository `smart-inventory`
4. Klik "Import"
5. Pada bagian "Environment Variables", masukkan:
   - `NEXT_PUBLIC_SUPABASE_URL` = (dari Supabase)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (dari Supabase)
6. Klik "Deploy"
7. Tunggu hingga deployment selesai (5-10 menit)

✅ Aplikasi sudah live!

---

## 🐛 Troubleshooting

### Error: "Cannot find module '@supabase/supabase-js'"
```bash
npm install @supabase/supabase-js
npm run dev
```

### Error: "NEXT_PUBLIC_SUPABASE_URL is undefined"
1. Check `.env.local` sudah ada dan file tidak corrupt
2. Pastikan values tidak kosong
3. Restart dev server: Ctrl+C lalu `npm run dev`

### Error: "Database connection failed"
1. Check Supabase project sudah "Active" (bukan suspended)
2. Verify API keys di `.env.local`
3. Test koneksi di Supabase SQL Editor

### Error: "Authentication failed"
1. Pastikan user sudah terdaftar di Supabase Auth
2. Check password benar
3. Jika lupa password, gunakan "Forgot password" di login page

### Page blank atau tidak load
1. Buka DevTools (F12)
2. Lihat Console tab untuk error messages
3. Check Network tab untuk failed requests
4. Copy error message dan search di documentation

---

## 📱 Features & Pages

| Page | URL | Deskripsi |
|------|-----|-----------|
| Dashboard | `/dashboard` | Stats & recent items |
| Barang | `/barang` | CRUD inventory |
| Scan | `/scan` | RFID scanning |
| Log | `/log` | Activity history |
| Profile | `/profile` | User account |
| Login | `/login` | Authentication |
| Register | `/register` | New account |

---

## 📖 Documentation Links

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

---

## 🤝 Getting Help

Jika ada masalah:

1. **Check documentation** - Cari di link di atas
2. **Google error message** - Biasanya sudah ada solusi
3. **Check GitHub issues** - Lihat apakah sudah ada yang report
4. **Ask in community** - Supabase Discord, Stack Overflow, etc.

---

## ✨ Next Steps

Setelah setup berhasil:

1. **Explore dashboard** - Lihat struktur project
2. **Create test data** - Add beberapa barang via UI
3. **Test RFID scan** - Coba scan fitur
4. **Customize** - Edit warna, text, fields sesuai kebutuhan
5. **Deploy** - Ke Vercel atau hosting lain

---

**Happy coding! 🚀**
