'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, getUserFromToken } from '@/utils/auth';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Cek apakah user sudah login
    if (isAuthenticated()) {
      // Redirect ke dashboard sesuai role
      const user = getUserFromToken();
      if (user?.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (user?.role === 'PETUGAS') {
        router.push('/petugas/dashboard');
      } else if (user?.role === 'OWNER') {
        router.push('/owner/dashboard');
      }
    } else {
      // Redirect ke login
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">🅿️ Sistem Parkir</h1>
        <p className="text-blue-100">Sedang memuat...</p>
      </div>
    </div>
  );
}
