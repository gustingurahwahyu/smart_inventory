# Smart Inventory - RFID Management System

Sistem manajemen inventory berbasis RFID yang telah dikonversi dari Laravel ke Next.js dengan database Supabase.

## 🚀 Fitur

- 📊 **Dashboard Real-time** - Pantau status inventory dengan auto-refresh setiap 3 detik
- 📦 **Manajemen Barang** - CRUD dan filtering data inventory
- 🔍 **RFID Scanning** - Scan dan registrasi barang baru
- 📋 **Activity Log** - Riwayat lengkap dengan filter tanggal
- 👤 **Profile Management** - Kelola informasi akun pengguna
- 🔐 **Authentication** - Secure login/register dengan Supabase Auth

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel

## 📋 Prerequisites

- Node.js 18+ dan npm
- Akun Supabase (gratis di https://supabase.com)

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase

#### a. Create Supabase Project
1. Buka https://supabase.com dan login/daftar
2. Create new project
3. Tunggu project siap (± 2 menit)

#### b. Setup Database Schema
1. Buka SQL Editor di Supabase dashboard
2. Copy-paste seluruh isi file `SUPABASE_SCHEMA.sql`
3. Run query dengan tombol "Run"
4. Tunggu semua table dan index selesai dibuat

#### c. Setup Authentication
1. Buka menu "Authentication" → "Providers"
2. Email provider sudah enabled default
3. Buka "Auth Policies" dan pastikan RLS aktif

#### d. Get API Keys
1. Buka menu "Settings" → "API"
2. Copy dan simpan:
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **Anon Public Key** (NEXT_PUBLIC_SUPABASE_ANON_KEY)

### 3. Configure Environment Variables

Update file `.env.local` dengan Supabase credentials:

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_RFID_SECRET_KEY=your_rfid_secret_key_here
```

### 4. Run Development Server

```bash
npm run dev
```

Buka http://localhost:3000 di browser

### 5. Create Demo User (Optional)

Di Supabase dashboard:
1. Buka menu "Authentication" → "Users"
2. Klik tombol "Add user"
3. Input:
   - Email: `demo@example.com`
   - Password: `demo123456`
4. Klik "Create user"

Sekarang bisa login dengan credentials tersebut.

## 📱 Struktur Project

```
src/
├── app/
│   ├── (auth)/                 # Auth pages (login, register)
│   ├── (dashboard)/            # Protected pages
│   │   ├── dashboard/          # Dashboard page
│   │   ├── barang/             # Item management
│   │   ├── scan/               # RFID scanning
│   │   ├── log/                # Activity logs
│   │   ├── profile/            # User profile
│   │   └── layout.tsx          # Dashboard layout
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Root page
├── components/                 # Reusable React components
├── hooks/
│   └── useAuth.tsx             # Authentication hook & context
├── lib/
│   ├── supabase.ts             # Supabase client & types
│   ├── api.ts                  # API client functions
│   └── utils.ts                # Utility functions
└── backup_views/               # Original Laravel Blade templates

public/                         # Static files

SUPABASE_SCHEMA.sql             # Database schema SQL
.env.local                       # Environment variables
```

## 🔐 Security

- ✅ Row Level Security (RLS) aktif di semua table
- ✅ Authenticated users hanya bisa akses data mereka sendiri
- ✅ Password hashing menggunakan Supabase Auth
- ✅ Environment variables untuk secrets
- ✅ Protected API routes dengan authentication

## 🚀 Deploy to Vercel

### 1. Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-github-repo-url
git push origin main
```

### 2. Deploy ke Vercel
1. Buka https://vercel.com/new
2. Import GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click Deploy

## 📊 Database Schema

### Tables

**barang**
- `id` - Primary key
- `uid` - Unique RFID identifier
- `nama_barang` - Item name
- `kategori` - Category (optional)
- `status` - 'ADA' or 'KELUAR'
- `last_seen` - Last scan timestamp
- `created_at`, `updated_at` - Timestamps

**log_barang**
- `id` - Primary key
- `barang_id` - Foreign key to barang
- `uid` - RFID identifier
- `aksi` - 'MASUK' or 'KELUAR'
- `waktu` - Activity timestamp
- `created_at`, `updated_at` - Timestamps

## 🐛 Troubleshooting

### "NEXT_PUBLIC_SUPABASE_URL is not defined"
- Pastikan `.env.local` sudah dibuat dengan benar
- Restart dev server: `npm run dev`

### Database connection error
- Cek Supabase project URL dan API keys di `.env.local`
- Pastikan network/firewall tidak memblokir Supabase

### RLS policy errors
- Pastikan user sudah login sebelum akses data
- Check RLS policies di Supabase SQL Editor

### Build errors
- Clear node_modules: `rm -r node_modules && npm install`
- Clear `.next` folder: `rm -r .next && npm run dev`

## 📝 Development Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## 🔄 Migration dari Laravel

Project ini adalah hasil konversi dari Laravel:
- ✅ Database schema dipindahkan ke Supabase
- ✅ Controllers menjadi API functions di lib/api.ts
- ✅ Blade templates dikonversi ke React components
- ✅ Laravel Auth digantikan Supabase Auth
- ✅ Styling Tailwind CSS tetap sama

## 📄 License

MIT

## 🤝 Support

Jika ada pertanyaan atau issue, silakan buat issue di repository.

---

**Built with ❤️ from Laravel to Next.js**
- PATCH /api/barang/{id}
- GET /api/log
- POST /api/rfid/scan (butuh header X-API-KEY)

## Keamanan RFID (LAN lokal)

Tambahkan header `X-API-KEY` untuk akses `/api/rfid/scan`.

Contoh:
```http
POST http://<ip-server>:8000/api/rfid/scan
X-API-KEY: rfid-local-key-2026
Content-Type: application/json

{"uid":"04A1B2C3D4"}
```

## Halaman

- /dashboard
- /barang
- /log
- /scan
