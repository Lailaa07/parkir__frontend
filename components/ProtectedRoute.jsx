'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { removeToken, getUserFromToken, hasRole } from '@/utils/auth';

/**
 * Komponen untuk melindungi route
 * Hanya user dengan role tertentu yang bisa akses
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const router = useRouter();

  useEffect(() => {
    // Cek apakah user sudah login
    const user = getUserFromToken();

    if (!user) {
      // Redirect ke login jika belum login
      router.push('/login');
      return;
    }

    // Cek apakah user punya role yang sesuai
    if (requiredRole && user.role !== requiredRole) {
      // Redirect ke unauthorized page jika role tidak sesuai
      router.push('/unauthorized');
      return;
    }
  }, [requiredRole, router]);

  return children;
}
