# 🅿️ Aplikasi Sistem Parkir - Frontend (Next.js)

Aplikasi frontend untuk Sistem Manajemen Parkir menggunakan Next.js dengan 3 role user: Admin, Petugas, dan Owner.

## 📋 Fitur Utama

### 1. **Halaman Login** (`app/login/page.jsx`)
- Input username dan password
- Validasi login dengan backend
- JWT token disimpan di localStorage
- Redirect ke dashboard sesuai role user
- Tampilan modern dengan Tailwind CSS

### 2. **Dashboard Admin** (`app/admin/dashboard/page.jsx`)
- Statistik jumlah user, tarif, area, dan kendaraan
- Menu akses cepat
- Sidebar responsive
- Navbar dengan profil user

### 3. **Sub-menu Admin**
- **Kelola User** (`app/admin/users/page.jsx`) - CRUD user
- **Kelola Tarif** (`app/admin/tarif/page.jsx`) - CRUD tarif parkir
- **Kelola Area** (`app/admin/area/page.jsx`) - CRUD area parkir
- **Kelola Kendaraan** (`app/admin/kendaraan/page.jsx`) - Lihat daftar kendaraan
- **Log Aktivitas** (`app/admin/logs/page.jsx`) - Lihat riwayat aktivitas user

### 4. **Dashboard Petugas** (`app/petugas/dashboard/page.jsx`)
- Statistik transaksi hari ini
- Total pendapatan
- Tabel transaksi terakhir

### 5. **Transaksi Petugas** (`app/petugas/transaksi/page.jsx`)
- Input kendaraan masuk (no plat, jenis, area)
- Fitur update status keluar
- Validasi data

### 6. **Dashboard Owner** (`app/owner/dashboard/page.jsx`)
- Total transaksi keseluruhan
- Total pendapatan keseluruhan

### 7. **Rekap Transaksi Owner** (`app/owner/rekap/page.jsx`)
- Filter berdasarkan tanggal awal dan akhir
- Tampilkan total pendapatan periode
- Tabel detail transaksi
- Fitur cetak laporan

## 🛠️ Teknologi yang Digunakan

- **Next.js 14** - React framework
- **TypeScript/JavaScript** - Bahasa pemrograman
- **Tailwind CSS** - Styling
- **JWT** - Authentication
- **localStorage** - Token storage
- **Fetch API** - HTTP requests

## 📁 Struktur Folder

```
frontend/
├── app/
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page (redirect)
│   ├── login/
│   │   └── page.jsx         # Halaman login
│   ├── admin/
│   │   ├── dashboard/
│   │   │   └── page.jsx     # Admin dashboard
│   │   ├── users/
│   │   │   └── page.jsx     # Kelola user
│   │   ├── tarif/
│   │   │   └── page.jsx     # Kelola tarif
│   │   ├── area/
│   │   │   └── page.jsx     # Kelola area
│   │   ├── kendaraan/
│   │   │   └── page.jsx     # Kelola kendaraan
│   │   └── logs/
│   │       └── page.jsx     # Log aktivitas
│   ├── petugas/
│   │   ├── dashboard/
│   │   │   └── page.jsx     # Petugas dashboard
│   │   ├── transaksi/
│   │   │   └── page.jsx     # Input transaksi
│   │   └── struk/
│   │       └── page.jsx     # Cetak struk
│   ├── owner/
│   │   ├── dashboard/
│   │   │   └── page.jsx     # Owner dashboard
│   │   └── rekap/
│   │       └── page.jsx     # Rekap transaksi
│   ├── unauthorized/
│   │   └── page.jsx         # Halaman akses ditolak
│   └── globals.css          # Global styles
├── components/
│   ├── Navbar.jsx           # Navigation bar
│   ├── ProtectedRoute.jsx   # Route protection wrapper
│   ├── SidebarAdmin.jsx     # Admin sidebar
│   ├── SidebarPetugas.jsx   # Petugas sidebar
│   └── SidebarOwner.jsx     # Owner sidebar
├── utils/
│   └── auth.js              # Authentication utilities
├── services/
│   └── api.js               # API service
├── package.json
├── tsconfig.json
└── .env.example
```

## 🚀 Setup & Installation

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Setup Environment Variables
```bash
# Copy .env.example ke .env.local
cp .env.example .env.local

# Edit .env.local dan sesuaikan API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Run Development Server
```bash
npm run dev
```

Buka browser di: `http://localhost:3000`

### 4. Build untuk Production
```bash
npm run build
npm run start
```

## 🔐 Sistem Authentication

### Login Flow
1. User input username & password
2. Request ke backend `/api/auth/login`
3. Backend return JWT token + user data
4. Token disimpan di localStorage
5. User redirect ke dashboard sesuai role

### Token Management
- **Simpan**: `saveToken(token)` - Simpan ke localStorage
- **Ambil**: `getToken()` - Ambil dari localStorage
- **Hapus**: `removeToken()` - Hapus saat logout
- **Decode**: `decodeToken(token)` - Decode JWT payload

### Route Protection
Gunakan `<ProtectedRoute requiredRole="ADMIN">` untuk melindungi halaman:
```jsx
<ProtectedRoute requiredRole="ADMIN">
  <AdminDashboard />
</ProtectedRoute>
```

## 📡 API Integration

### Services
Semua API calls melalui `services/api.js`:

```javascript
// Auth
authAPI.login(username, password)
authAPI.logout()

// User
userAPI.getAll()
userAPI.getById(id)
userAPI.create(userData)
userAPI.update(id, userData)
userAPI.delete(id)

// Transaksi
transaksiAPI.getAll()
transaksiAPI.getByDateRange(startDate, endDate)
transaksiAPI.create(transactionData)
transaksiAPI.update(id, transactionData)

// Tarif, Area, Kendaraan, Log
// ... (similar structure)
```

### Header Authorization
Semua request otomatis menambahkan header:
```
Authorization: Bearer {token}
```

### Error Handling
- Response status 401 → Logout otomatis & redirect ke login
- Throw error dengan pesan dari backend
- Client-side validation sebelum request

## 👥 Role & Permissions

### Admin
- ✅ CRUD User
- ✅ CRUD Tarif Parkir
- ✅ CRUD Area Parkir
- ✅ Kelola Kendaraan
- ✅ Lihat Log Aktivitas

### Petugas
- ✅ Input Transaksi Parkir (masuk/keluar)
- ✅ Cetak Struk Parkir

### Owner
- ✅ Lihat Rekap Transaksi
- ✅ Filter Transaksi by Date Range
- ✅ Lihat Total Pendapatan

## 📱 Responsive Design

Semua halaman responsive untuk:
- 📱 Mobile (< 640px)
- 📱 Tablet (640px - 1024px)
- 🖥️ Desktop (> 1024px)

## 🎨 Styling

Menggunakan **Tailwind CSS** dengan:
- Color scheme: Blue & Purple gradient
- Consistent spacing & sizing
- Hover & transition effects
- Dark sidebar
- Clean & modern UI

## 🔄 State Management

- **React Hooks**: useState, useEffect
- **Client-side**: localStorage untuk token
- **Server-side**: Backend handle session

## 📝 Demo Credentials

```
Admin:
- Username: admin
- Password: password123

Petugas:
- Username: petugas
- Password: password123

Owner:
- Username: owner
- Password: password123
```

## ⚠️ Important Notes

1. **Backend Connection**: Pastikan backend running di `http://localhost:5000`
2. **Token Expiry**: Implementasi token refresh (optional)
3. **Security**: Gunakan HTTPS di production
4. **CORS**: Pastikan backend allow CORS requests dari frontend

## 🐛 Troubleshooting

### Login tidak berhasil
- Pastikan backend running
- Cek `NEXT_PUBLIC_API_URL` di `.env.local`
- Lihat console browser untuk error message

### 401 Unauthorized
- Token expired - login ulang
- Role tidak sesuai - gunakan account dengan role yang tepat

### Halaman kosong
- Cek apakah ada error di console
- Pastikan route protection terpenuhi

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [JWT.io](https://jwt.io)

## 👨‍💻 Dibuat untuk

Siswa SMK - Program Pemula (Novice Programmer)

---

**Version**: 1.0  
**Last Updated**: January 2024
