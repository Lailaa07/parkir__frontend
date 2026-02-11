'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function SidebarAdmin() {
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      href: '/admin/dashboard',
    },
    {
      id: 'user',
      label: 'Kelola User',
      icon: '👥',
      href: '/admin/users',
    },
    {
      id: 'tarif',
      label: 'Kelola Tarif',
      icon: '💰',
      href: '/admin/tarif',
    },
    {
      id: 'area',
      label: 'Kelola Area',
      icon: '🅿️',
      href: '/admin/area',
    },
    {
      id: 'kendaraan',
      label: 'Kelola Kendaraan',
      icon: '🚗',
      href: '/admin/kendaraan',
    },
    {
      id: 'log',
      label: 'Log Aktivitas',
      icon: '📋',
      href: '/admin/logs',
    },
  ];

  return (
    <>
      {/* Toggle Button (Mobile) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-20 left-4 z-30 md:hidden bg-blue-600 text-white p-2 rounded-lg"
      >
        {isOpen ? '✕' : '☰'}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:relative left-0 top-16 h-screen w-64 bg-gray-900 text-white transform transition-transform duration-300 z-20 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-center">ADMIN</h2>
        </div>

        {/* Menu Items */}
        <nav className="mt-6">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition border-l-4 border-transparent hover:border-blue-500"
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Overlay (Mobile) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-10 top-16"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
}
