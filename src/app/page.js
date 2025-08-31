"use client"
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Redirect langsung ke halaman login
    router.push('/login')
  }, [router])

  // Loading screen sementara redirect
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4 animate-pulse">
          <span className="text-white text-2xl font-bold">R</span>
        </div>
        <h1 className="text-xl font-semibold text-gray-700 mb-2">Restoran Yusa</h1>
        <p className="text-gray-500">Mengarahkan ke halaman login...</p>
      </div>
    </div>
  )
}

// You can export or use menuByRole elsewhere as needed
const menuByRole = {
  KEPALA_TOKO: [
    { href: '/roles/kepala-toko', label: 'Dashboard' },
    { href: '/users', label: 'Manajemen Karyawan' },
    { href: '/menu', label: 'Menu' },
    { href: '/ingredient', label: 'Bahan/Ingredient' },
    { href: '/recipe', label: 'Resep' },
    { href: '/Analisis-Penjualan', label: 'Analisis Penjualan' },
    { href: '/laporan', label: 'Laporan' },
  ],
  WAITER: [
    { href: '/daftar-menu', label: 'Daftar Menu' },
    { href: '/pesanan', label: 'Daftar Pesanan' },
    { hred: '/daftar-meja', label: 'Daftar Meja'}
  ],
  KASIR: [
    { href: '/payment', label: 'Pembayaran' },
    { href: '/riwayat-transaksi', label: 'Riwayat Transaksi' },
  ],
  KOKI: [
    { href: '/daftar-pesanan', label: 'Daftar Pesanan' },
    { href: '/daftar-bahan', label: 'Stok' },
    { href: '/resep', label: 'Resep' },
  ],
};
