'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { removeToken, getUserFromToken } from '@/utils/auth';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Load user dari token setelah client mount
  useEffect(() => {
    const userData = getUserFromToken();
    setUser(userData);
  }, []);

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg sticky top-0 z-40">
      <div className="flex items-center justify-between h-16 px-4 md:px-8">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">🅿️</span>
          <span className="font-bold text-lg hidden md:inline">Sistem Parkir</span>
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/20 transition"
          >
            <span className="text-lg">👤</span>
            <span className="text-sm font-medium">{user?.nama_lengkap || 'Loading...'}</span>
            <span className="text-xs bg-white/30 px-2 py-0.5 rounded">
              {user?.role || 'User'}
            </span>
          </button>

          {/* Dropdown Menu */}
          {showDropdown && user && (
            <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200">
                <p className="text-xs text-gray-500">Logged in as</p>
                <p className="font-semibold text-sm">{user?.username}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 font-medium transition"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
