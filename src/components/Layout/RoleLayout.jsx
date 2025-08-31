"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const RoleLayout = ({ children, role, currentPage }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const router = useRouter()

  // Menu items berdasarkan role
  const getMenuItems = (role) => {
    // Convert role to correct path format
    const rolePath = role === 'KEPALA_TOKO' ? 'kepala-toko' : role.toLowerCase()
    
    const commonItems = [
      {label: 'Dashboard', path: `/roles/${rolePath}` }
    ]

    switch (role) {
      case 'KEPALA_TOKO':
        return [
          ...commonItems,
          {label: 'Laporan Bahan', path: `/roles/kepala-toko/lap-bahan` },
          {label: 'Laporan Karyawan', path: `/roles/kepala-toko/lap-karyawan` },
          {label: 'Laporan Menu', path: `/roles/kepala-toko/lap-menu` },
          {label: 'Resep', path: `/roles/kepala-toko/lap-resep` },
          {label: 'Analisis Penjualan', path: `/roles/kepala-toko/Analisis-Penjualan` },
          {label: 'Transaksi', path: `/roles/kepala-toko/lap-transaksi` }
        ]
      case 'KASIR':
        return [
          ...commonItems,
          {label: 'Pembayaran', path: `/roles/kasir/pembayaran` },
          {label: 'Riwayat Transaksi', path: `/roles/kasir/riwayat-transaksi` }
        ]
      case 'KOKI':
        return [
          ...commonItems,
          {label: 'Daftar Pesanan', path: `/roles/koki/daftar-pesanan` },
          {label: 'Stok', path: `/roles/koki/daftar-bahan` },
          {label: 'Resep', path: `/roles/koki/resep` },
        ]
      case 'WAITER':
        return [
          ...commonItems,
          {label: 'Daftar Menu', path: `/roles/waiter/daftar-menu` },
          {label: 'Daftar Pesanan', path: `/roles/waiter/pesanan` },
          {label: 'Daftar Meja', path: `/roles/waiter/daftar-meja` }
        ]
      default:
        return commonItems
    }
  }

  const menuItems = getMenuItems(role)

  // Function to get icon for each menu item
  const getMenuIcon = (label) => {
    const iconMap = {
      'Dashboard': '🏠',
      'Laporan Bahan': '📦',
      'Laporan Karyawan': '👥',
      'Laporan Menu': '📋',
      'Resep': '📝',
      'Analisis Penjualan': '📊',
      'Transaksi': '💳',
      'Pembayaran': '💰',
      'Riwayat Transaksi': '📜',
      'Daftar Pesanan': '📃',
      'Stok': '📦',
      'Daftar Menu': '🍽️',
      'Daftar Meja': '🪑'
    }
    return iconMap[label] || '📌'
  }

  const handleLogout = () => {
    // Clear session/token
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-72' : 'w-20'} bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white transition-all duration-300 flex flex-col shadow-2xl relative overflow-hidden border-r border-slate-700/50`}>
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10"></div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-400/20 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent"></div>
        
        {/* Header */}
        <div className="relative p-6 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                  <span className="text-white font-bold text-xl">R</span>
                </div>
                <div>
                  <span className="font-bold text-lg">Restoran Yusa</span>
                  <div className="text-xs text-slate-300 opacity-80">Management System</div>
                </div>
              </div>
            )}
            {!sidebarOpen && (
              <div className="flex justify-center w-full">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg">R</span>
                </div>
              </div>
            )}
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-slate-700/50 transition-colors relative z-10"
            >
              <span className="text-lg">{sidebarOpen ? '◀' : '▶'}</span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-6 relative z-10">
          <div className="mb-4">
            {sidebarOpen && (
              <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-3">
                Navigation
              </div>
            )}
          </div>
          <ul className="space-y-2">
            {menuItems.map((item, index) => (
              <li key={index}>
                <button
                  onClick={() => router.push(item.path)}
                  className={`group w-full flex items-center space-x-4 p-3 rounded-xl transition-all duration-200 relative overflow-hidden ${
                    currentPage === item.path 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105' 
                      : 'hover:bg-slate-700/50 text-slate-300 hover:text-white hover:transform hover:scale-102'
                  }`}
                >
                  {/* Icon background */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    currentPage === item.path 
                      ? 'bg-white/20' 
                      : 'bg-slate-700 group-hover:bg-slate-600'
                  }`}>
                    <span className="text-sm">
                      {getMenuIcon(item.label)}
                    </span>
                  </div>
                  {sidebarOpen && (
                    <div className="flex-1 text-left">
                      <span className="font-medium">{item.label}</span>
                    </div>
                  )}
                  {currentPage === item.path && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-white rounded-l-full"></div>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Info & Logout */}
        <div className="p-6 border-t border-slate-700/50 relative z-10">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white text-lg">👤</span>
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <div className="text-sm font-semibold text-white">Admin User</div>
                <div className="text-xs text-slate-300 bg-slate-700/50 px-2 py-1 rounded-full inline-block">
                  {role.replace('_', ' ')}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="group w-full flex items-center space-x-4 p-3 text-slate-300 hover:bg-red-500/20 hover:text-red-300 rounded-xl transition-all duration-200 border border-slate-700/50 hover:border-red-500/50"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-700 group-hover:bg-red-500/30 flex items-center justify-center transition-colors">
              <span>🚪</span>
            </div>
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-lg border-b px-8 py-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50"></div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/30 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-1">
                {role === 'KEPALA_TOKO' ? 'Kepala Toko' : role.charAt(0) + role.slice(1).toLowerCase()} Dashboard
              </h1>
              <p className="text-sm text-gray-600">
                Selamat datang di sistem manajemen restoran
              </p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-700">
                  {new Date().toLocaleDateString('id-ID', { 
                    weekday: 'long', 
                    day: 'numeric',
                    month: 'long'
                  })}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date().toLocaleTimeString('id-ID', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white text-sm">👤</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto bg-gradient-to-br from-gray-50 to-blue-50/30 relative">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-blue-50/20 to-purple-50/20"></div>
          </div>
          <div className="relative p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default RoleLayout
