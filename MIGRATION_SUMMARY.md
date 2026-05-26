# 🔄 Migration Summary: Laravel → Next.js

Dokumen ini menjelaskan mapping dari Laravel architecture ke Next.js, dan apa yang telah dikonversi.

## 📊 Conversion Overview

| Aspek | Laravel | Next.js |
|-------|---------|---------|
| Framework | Laravel 13 | Next.js 14 |
| Database | MySQL/SQLite | Supabase (PostgreSQL) |
| Authentication | Laravel Breeze | Supabase Auth |
| Frontend | Blade + AlpineJS | React 18 + TypeScript |
| Styling | Tailwind CSS | Tailwind CSS (same) |
| API Server | Laravel Routes | API functions (client-side) |
| Deployment | Traditional | Vercel |

## 🗂️ File Structure Mapping

### Laravel → Next.js

```
Laravel                          Next.js
├── routes/
│   ├── web.php      →    src/app/(dashboard)/
│   ├── api.php      →    src/lib/api.ts
│   └── auth.php     →    @supabase/auth
├── app/
│   ├── Models/      →    src/lib/api.ts (types)
│   └── Controllers/ →    src/lib/api.ts (functions)
├── resources/
│   └── views/       →    src/app & components/
├── database/
│   └── migrations   →    SUPABASE_SCHEMA.sql
└── storage/         →    Supabase Storage (future)

Next.js Structure
src/
├── app/              # Pages & layouts (App Router)
│   ├── (auth)/      # Public routes (group)
│   ├── (dashboard)/ # Protected routes (group)
│   └── api/         # API routes (optional)
├── lib/             # Business logic & utilities
├── components/      # Reusable React components
├── hooks/           # Custom React hooks
└── app/globals.css  # Global styles
```

## 🔄 Route Mapping

### Public Routes
| Laravel | Next.js | Status |
|---------|---------|--------|
| `/` | `/` | Redirect to /dashboard or /login |
| `GET /login` | `GET /login` | ✅ |
| `GET /register` | `GET /register` | ✅ |

### Dashboard Routes
| Laravel | Next.js | Description |
|---------|---------|-------------|
| `/dashboard` | `/dashboard` | ✅ Stats & recent items |
| `/barang` | `/barang` | ✅ Item management |
| `/scan` | `/scan` | ✅ RFID scanning |
| `/log` | `/log` | ✅ Activity logs |
| `/profile` | `/profile` | ✅ User profile |

## 🔌 API Mapping

### Laravel Controllers → Next.js Functions

#### BarangController
```php
// Laravel
class BarangController {
    public function index()      → getBarang()
    public function store()      → createBarang()
    public function update()     → updateBarang()
}
```

#### LogController
```php
// Laravel
class LogController {
    public function index()      → getLogs()
}
```

#### RFIDController
```php
// Laravel
class RFIDController {
    public function scan()       → scanRFID()
}
```

All functions moved to `src/lib/api.ts`

## 🗄️ Database Mapping

### Blade Templates → React Components

| Blade Template | React Component | Location |
|---|---|---|
| `dashboard.blade.php` | Dashboard page | `src/app/(dashboard)/dashboard/page.tsx` |
| `barang/index.blade.php` | Barang page | `src/app/(dashboard)/barang/page.tsx` |
| `scan/index.blade.php` | Scan page | `src/app/(dashboard)/scan/page.tsx` |
| `log/index.blade.php` | Log page | `src/app/(dashboard)/log/page.tsx` |
| `profile/edit.blade.php` | Profile page | `src/app/(dashboard)/profile/page.tsx` |

## 🔐 Authentication Mapping

### Laravel Breeze → Supabase Auth

| Laravel | Supabase | Notes |
|---------|----------|-------|
| `auth()->user()` | `useAuth()` hook | Custom React hook |
| `Auth::login()` | `signIn()` | In AuthProvider |
| `Auth::register()` | `signUp()` | In AuthProvider |
| `Auth::logout()` | `signOut()` | In AuthProvider |
| Middleware `auth` | `useAuth()` + redirect | Protected routes |
| Session | JWT Token | Supabase handles |

## 💾 Database Mapping

### Laravel Models → Supabase Tables

#### User Model
```php
// Laravel
User extends Model {
    id, email, password, ...
}
```
→ **Supabase Auth** (automatic)

#### Barang Model
```php
// Laravel
Barang extends Model {
    id, uid, nama_barang, kategori, status, last_seen, timestamps
}
```
→ **Supabase table `barang`** (same structure)

#### LogBarang Model
```php
// Laravel
LogBarang extends Model {
    id, barang_id, uid, aksi, waktu, timestamps
}
```
→ **Supabase table `log_barang`** (same structure)

## 🔄 Data Flow

### Before (Laravel)
```
User Browser
    ↓
Laravel Routes (web.php)
    ↓
Controllers (fetch/process)
    ↓
Models (DB queries)
    ↓
SQLite/MySQL
    ↓
Blade Template (render)
    ↓
Browser (HTML)
```

### After (Next.js + Supabase)
```
User Browser (React)
    ↓
Next.js Page/Component
    ↓
API Functions (src/lib/api.ts)
    ↓
Supabase Client
    ↓
Supabase (PostgreSQL)
    ↓
Re-render component
    ↓
Browser (updated UI)
```

## 🎨 UI/UX Changes

### Maintained
- ✅ Same Tailwind CSS styling
- ✅ Same color scheme & typography
- ✅ Same layout & component structure
- ✅ Same functionality & features
- ✅ Same real-time refresh (3 seconds)

### Improved
- ✅ Better responsive design
- ✅ Smoother interactions (React)
- ✅ Type-safe with TypeScript
- ✅ Better performance (no server rendering)
- ✅ Automatic re-render on data change

## 🔐 Security Improvements

| Aspect | Laravel | Next.js | Improvement |
|--------|---------|---------|-------------|
| Auth | Session-based | JWT (Supabase) | ✅ More secure |
| API | CSRF tokens | Supabase RLS | ✅ Row-level security |
| Secrets | .env server-side | .env.local | ✅ Clear separation |
| Passwords | Hashed (Bcrypt) | Supabase Auth | ✅ Managed by Supabase |

## 📦 Dependencies Mapping

### Removed (Laravel)
```
laravel/framework
laravel/breeze
laravel/tinker
php/composer
```

### Added (Next.js)
```
next
react
@supabase/supabase-js
@supabase/auth-helpers-nextjs
typescript
tailwindcss
```

## 🚀 Deployment Mapping

| Aspect | Laravel | Next.js |
|--------|---------|---------|
| **Server** | PHP server | Vercel (Node.js) |
| **Database** | Managed MySQL | Supabase (PostgreSQL) |
| **Hosting** | Traditional host | Vercel (Serverless) |
| **CI/CD** | Manual deployment | GitHub → Vercel auto |
| **Scaling** | Vertical | Automatic (Vercel) |
| **Cost** | Monthly fee | Free tier available |

## 📝 Code Examples

### Get Items - Before & After

#### Laravel (BarangController.php)
```php
public function index(Request $request) {
    $query = Barang::query();
    if ($request->filled('q')) {
        $term = trim((string) $request->string('q'));
        $query->where('nama_barang', 'like', "%{$term}%")
              ->orWhere('uid', 'like', "%{$term}%");
    }
    return response()->json($query->get());
}
```

#### Next.js (lib/api.ts)
```typescript
export async function getBarang(params?: {
    q?: string;
    status?: 'ADA' | 'KELUAR';
}): Promise<BarangResponse> {
    let query = supabase
        .from('barang')
        .select('*')
        .order('updated_at', { ascending: false });
    
    if (params?.q) {
        query = query.or(
            `nama_barang.ilike.%${params.q}%,
             uid.ilike.%${params.q}%`
        );
    }
    
    const { data, error } = await query;
    return { items: data || [], meta: {} };
}
```

### Component Usage - Before & After

#### Laravel (Blade)
```blade
@foreach($items as $item)
    <tr>
        <td>{{ $item->uid }}</td>
        <td>{{ $item->nama_barang }}</td>
        <td>{{ $item->status }}</td>
    </tr>
@endforeach
```

#### Next.js (React)
```jsx
{items.map(item => (
    <tr key={item.id}>
        <td>{item.uid}</td>
        <td>{item.nama_barang}</td>
        <td>{item.status}</td>
    </tr>
))}
```

## ✨ New Features Enabled

With Next.js + Supabase:
- [ ] Real-time updates (Supabase subscriptions)
- [ ] Progressive Web App (PWA)
- [ ] Offline mode (Service Workers)
- [ ] Advanced caching (Next.js)
- [ ] API routes (optional)
- [ ] Image optimization (Next.js Image)
- [ ] Mobile-friendly (Responsive)

## 📚 Migration Checklist

- [x] Database schema migrated to Supabase
- [x] Authentication implemented with Supabase Auth
- [x] All CRUD operations working
- [x] UI components recreated in React
- [x] Real-time data refresh maintained
- [x] Styling preserved (Tailwind)
- [x] Responsive design maintained
- [x] Documentation created

## 🎯 Next Steps

1. **Test thoroughly** - All features should work identically
2. **Customize** - Adjust colors, text, fields if needed
3. **Deploy** - To Vercel or preferred host
4. **Monitor** - Check Supabase analytics
5. **Maintain** - Regular updates & backups

## ❓ FAQ

**Q: Do I need to keep Laravel files?**
A: No, backup_views/ folder contains originals for reference only.

**Q: Can I add new features?**
A: Yes! React makes it easier to add new components.

**Q: Is my data safe?**
A: Yes, Supabase has enterprise-grade security & backups.

**Q: How do I handle file uploads?**
A: Use Supabase Storage (not implemented yet).

**Q: Can I go back to Laravel?**
A: No, but all logic is documented & can be recreated.

---

**Conversion completed successfully! 🎉**
