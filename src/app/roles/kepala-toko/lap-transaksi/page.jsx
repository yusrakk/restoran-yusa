"use client"
import React, { useState, useEffect } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import RoleLayout from '../../../../components/Layout/RoleLayout'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function LaporanTransaksi() {
  const currentPage = '/roles/kepala-toko/lap-transaksi'
  
  // State untuk data transaksi
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('today') // today, month, year
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('newest') // newest, oldest, highest, lowest
  
  // State untuk filter tanggal
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  
  // State untuk statistik
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalRevenue: 0,
    averageTransaction: 0,
    todayTransactions: 0,
    monthTransactions: 0,
    yearTransactions: 0,
    todayRevenue: 0,
    monthRevenue: 0,
    yearRevenue: 0
  })

  // Fetch transaksi data
  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/report/transactions?period=${selectedPeriod}&startDate=${startDate}&endDate=${endDate}`)
      
      if (response.ok) {
        const data = await response.json()
        setTransactions(data.transactions || [])
        setStats(data.stats || {})
      } else {
        console.error('Error fetching transactions')
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [selectedPeriod, startDate, endDate])

  // Set default dates
  useEffect(() => {
    const today = new Date()
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    
    if (!startDate) {
      setStartDate(firstDayOfMonth.toISOString().split('T')[0])
    }
    if (!endDate) {
      setEndDate(today.toISOString().split('T')[0])
    }
  }, [])

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Filter dan sort transaksi
  const filteredTransactions = transactions
    .filter(transaction => {
      const matchesSearch = 
        transaction.id.toString().includes(searchTerm) ||
        transaction.order?.waiter?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.cashier?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.paidAt) - new Date(a.paidAt)
        case 'oldest':
          return new Date(a.paidAt) - new Date(b.paidAt)
        case 'highest':
          return b.totalPrice - a.totalPrice
        case 'lowest':
          return a.totalPrice - b.totalPrice
        default:
          return 0
      }
    })

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['ID Transaksi', 'Tanggal', 'Meja', 'Waiter', 'Kasir', 'Total', 'Status']
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(transaction => [
        transaction.id,
        formatDate(transaction.paidAt),
        transaction.order?.tableNumber || '-',
        transaction.order?.waiter?.name || '-',
        transaction.cashier?.name || '-',
        transaction.totalPrice,
        'Selesai'
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `laporan-transaksi-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  // Prepare chart data
  const prepareChartData = () => {
    if (filteredTransactions.length === 0) return { labels: [], datasets: [] }

    // Group transactions by date
    const groupedData = filteredTransactions.reduce((acc, transaction) => {
      const date = new Date(transaction.paidAt).toLocaleDateString('id-ID')
      if (!acc[date]) {
        acc[date] = { count: 0, revenue: 0 }
      }
      acc[date].count += 1
      acc[date].revenue += transaction.totalPrice
      return acc
    }, {})

    const labels = Object.keys(groupedData).sort()
    const revenueData = labels.map(date => groupedData[date].revenue)

    return {
      labels,
      datasets: [
        {
          label: 'Revenue Harian',
          data: revenueData,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
        }
      ]
    }
  }

  return (
    <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Laporan Transaksi</h2>
          <p className="text-gray-600">Pantau semua transaksi penjualan berdasarkan periode waktu.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Hari Ini */}
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hari Ini</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.todayTransactions || 0}</p>
                <p className="text-sm text-gray-500">Transaksi</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-blue-600">{formatCurrency(stats.todayRevenue || 0)}</p>
                <p className="text-xs text-gray-500">Revenue</p>
              </div>
            </div>
          </div>

          {/* Bulan Ini */}
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Bulan Ini</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.monthTransactions || 0}</p>
                <p className="text-sm text-gray-500">Transaksi</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-green-600">{formatCurrency(stats.monthRevenue || 0)}</p>
                <p className="text-xs text-gray-500">Revenue</p>
              </div>
            </div>
          </div>

          {/* Tahun Ini */}
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tahun Ini</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.yearTransactions || 0}</p>
                <p className="text-sm text-gray-500">Transaksi</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-yellow-600">{formatCurrency(stats.yearRevenue || 0)}</p>
                <p className="text-xs text-gray-500">Revenue</p>
              </div>
            </div>
          </div>

          {/* Rata-rata */}
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rata-rata</p>
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.averageTransaction || 0)}</p>
                <p className="text-sm text-gray-500">Per Transaksi</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-purple-600">{stats.totalTransactions || 0}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Period Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Periode</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="today">Hari Ini</option>
                <option value="yesterday">Kemarin</option>
                <option value="week">Minggu Ini</option>
                <option value="month">Bulan Ini</option>
                <option value="year">Tahun Ini</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Mulai</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Akhir</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cari</label>
              <input
                type="text"
                placeholder="ID, Waiter, Kasir..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Urutkan</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="highest">Tertinggi</option>
                <option value="lowest">Terendah</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-800">
              Daftar Transaksi ({filteredTransactions.length})
            </h3>
            <button
              onClick={exportToCSV}
              className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600 flex items-center"
            >
              📊 Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Transaksi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal & Waktu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Meja</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waiter</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kasir</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span className="ml-2">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      Tidak ada transaksi ditemukan
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">#{transaction.id}</div>
                        <div className="text-sm text-gray-500">Order #{transaction.orderId}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(transaction.paidAt)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Meja {transaction.order?.tableNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{transaction.order?.waiter?.name || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{transaction.cashier?.name || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{formatCurrency(transaction.totalPrice)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Selesai
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Trend Revenue Harian</h3>
          {filteredTransactions.length > 0 ? (
            <div className="h-64">
              <Line
                data={prepareChartData()}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'top' },
                    title: { display: false }
                  },
                  scales: {
                    y: { 
                      beginAtZero: true,
                      ticks: {
                        callback: function(value) {
                          return formatCurrency(value);
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              Tidak ada data untuk ditampilkan
            </div>
          )}
        </div>

        {/* Period Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hari Ini */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Transaksi Hari Ini</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Transaksi:</span>
                <span className="font-semibold">{stats.todayTransactions || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Revenue:</span>
                <span className="font-semibold text-green-600">{formatCurrency(stats.todayRevenue || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Rata-rata per Transaksi:</span>
                <span className="font-semibold">{stats.todayTransactions > 0 ? formatCurrency((stats.todayRevenue || 0) / stats.todayTransactions) : formatCurrency(0)}</span>
              </div>
            </div>
          </div>

          {/* Bulan Ini */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Transaksi Bulan Ini</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Transaksi:</span>
                <span className="font-semibold">{stats.monthTransactions || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Revenue:</span>
                <span className="font-semibold text-green-600">{formatCurrency(stats.monthRevenue || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Rata-rata per Hari:</span>
                <span className="font-semibold">{formatCurrency((stats.monthRevenue || 0) / new Date().getDate())}</span>
              </div>
            </div>
          </div>

          {/* Tahun Ini */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Transaksi Tahun Ini</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Transaksi:</span>
                <span className="font-semibold">{stats.yearTransactions || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Revenue:</span>
                <span className="font-semibold text-green-600">{formatCurrency(stats.yearRevenue || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Rata-rata per Bulan:</span>
                <span className="font-semibold">{formatCurrency((stats.yearRevenue || 0) / (new Date().getMonth() + 1))}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
