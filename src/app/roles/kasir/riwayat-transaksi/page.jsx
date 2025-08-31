"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function KasirRiwayatTransaksiPage() {
  const currentPage = "/roles/kasir/riwayat-transaksi"
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all') // all, today, week, month
  const [currentUser, setCurrentUser] = useState(null)

  // Ambil data user dari localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setCurrentUser(JSON.parse(userData))
    }
  }, [])

  // Ambil riwayat transaksi dari API
  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/payment")
      if (res.ok) {
        const data = await res.json()
        // Urutkan berdasarkan tanggal terbaru
        const sortedData = data.sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt))
        setTransactions(sortedData)
      }
    } catch (err) {
      console.error("Gagal mengambil riwayat transaksi:", err)
      alert("Gagal mengambil riwayat transaksi")
    } finally {
      setLoading(false)
    }
  }

  // Filter transaksi berdasarkan periode
  const getFilteredTransactions = () => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.paidAt)
      
      switch (filter) {
        case 'today':
          return transactionDate >= today
        case 'week':
          return transactionDate >= weekAgo
        case 'month':
          return transactionDate >= monthAgo
        default:
          return true
      }
    })
  }

  // Hitung statistik
  const getStatistics = () => {
    const filtered = getFilteredTransactions()
    const totalTransactions = filtered.length
    const totalAmount = filtered.reduce((sum, transaction) => sum + transaction.totalPrice, 0)
    const avgAmount = totalTransactions > 0 ? totalAmount / totalTransactions : 0

    return {
      totalTransactions,
      totalAmount,
      avgAmount
    }
  }

  // Print receipt untuk transaksi tertentu
  const printReceipt = (transaction) => {
    const receiptWindow = window.open('', '_blank')
    const receiptContent = `
      <html>
        <head>
          <title>Struk Pembayaran</title>
          <style>
            body { font-family: monospace; padding: 20px; max-width: 300px; }
            .header { text-align: center; border-bottom: 2px solid #000; margin-bottom: 10px; padding-bottom: 10px; }
            .item { display: flex; justify-content: space-between; margin: 5px 0; }
            .total { border-top: 2px solid #000; margin-top: 10px; padding-top: 10px; font-weight: bold; }
            .footer { text-align: center; margin-top: 20px; border-top: 1px solid #000; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>RESTORAN YUSA</h2>
            <p>Struk Pembayaran</p>
            <p>No. ${transaction.order?.id} | Meja ${transaction.order?.tableNumber}</p>
            <p>${new Date(transaction.paidAt).toLocaleString("id-ID")}</p>
          </div>
          
          <div class="items">
            ${transaction.order?.orderItems?.map(item => `
              <div class="item">
                <span>${item.menu.name} (${item.quantity}x)</span>
                <span>Rp ${(item.menu.price * item.quantity).toLocaleString("id-ID")}</span>
              </div>
            `).join('') || ''}
          </div>
          
          <div class="total">
            <div class="item">
              <span>TOTAL:</span>
              <span>Rp ${transaction.totalPrice.toLocaleString("id-ID")}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>Kasir: ${transaction.cashier?.name || 'System'}</p>
            <p>Terima kasih atas kunjungan Anda!</p>
          </div>
        </body>
      </html>
    `
    receiptWindow.document.write(receiptContent)
    receiptWindow.document.close()
    receiptWindow.print()
  }

  const stats = getStatistics()
  const filteredTransactions = getFilteredTransactions()

  return (
    <RoleLayout role="KASIR" currentPage={currentPage}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Riwayat Transaksi</h2>
          <p className="text-gray-600">
            Lihat semua riwayat transaksi pembayaran yang telah dilakukan
          </p>
          {currentUser && (
            <div className="mt-2 text-sm text-blue-600">
              Kasir: {currentUser.name}
            </div>
          )}
        </div>

        {/* Filter & Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filter */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-3">Filter Periode</h3>
            <div className="space-y-2">
              {[
                { value: 'all', label: 'Semua' },
                { value: 'today', label: 'Hari Ini' },
                { value: 'week', label: '7 Hari Terakhir' },
                { value: 'month', label: '30 Hari Terakhir' }
              ].map(option => (
                <label key={option.value} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="filter"
                    value={option.value}
                    checked={filter === option.value}
                    onChange={(e) => setFilter(e.target.value)}
                    className="text-blue-600"
                  />
                  <span className="text-sm">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-blue-600 text-2xl font-bold">{stats.totalTransactions}</div>
              <div className="text-blue-800 text-sm font-medium">Total Transaksi</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-green-600 text-2xl font-bold">
                Rp {stats.totalAmount.toLocaleString("id-ID")}
              </div>
              <div className="text-green-800 text-sm font-medium">Total Pendapatan</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-purple-600 text-2xl font-bold">
                Rp {Math.round(stats.avgAmount).toLocaleString("id-ID")}
              </div>
              <div className="text-purple-800 text-sm font-medium">Rata-rata Transaksi</div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-500">Memuat riwayat transaksi...</div>
          </div>
        )}

        {/* Transactions List */}
        {!loading && filteredTransactions.length === 0 && (
          <div className="bg-white p-8 rounded-lg shadow-sm text-center">
            <div className="text-gray-500 mb-4">Tidak ada transaksi ditemukan</div>
            <div className="text-sm text-gray-400">
              Coba ubah filter periode atau buat transaksi baru
            </div>
          </div>
        )}

        {!loading && filteredTransactions.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                Daftar Transaksi ({filteredTransactions.length} transaksi)
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID Transaksi
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pesanan
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal & Waktu
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kasir
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Waiter
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          #{transaction.id}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          Pesanan #{transaction.order?.id}
                        </div>
                        <div className="text-sm text-gray-500">
                          Meja {transaction.order?.tableNumber}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(transaction.paidAt).toLocaleDateString("id-ID")}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(transaction.paidAt).toLocaleTimeString("id-ID")}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-green-600">
                          Rp {transaction.totalPrice.toLocaleString("id-ID")}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {transaction.cashier?.name || 'System'}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {transaction.order?.waiter?.name || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <button
                          onClick={() => printReceipt(transaction)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          🖨️ Cetak Struk
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary */}
        {!loading && filteredTransactions.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Ringkasan Transaksi</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Transaksi:</span>
                <span className="font-medium">{stats.totalTransactions} transaksi</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Pendapatan:</span>
                <span className="font-medium text-green-600">
                  Rp {stats.totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Rata-rata per Transaksi:</span>
                <span className="font-medium">
                  Rp {Math.round(stats.avgAmount).toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleLayout>
  )
}
