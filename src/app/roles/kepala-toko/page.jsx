"use client"
import React, { useState, useEffect } from 'react'
import RoleLayout from '../../../components/Layout/RoleLayout'
import DashboardCard from '../../../components/Dashboard/DashboardCard'

export default function KepalaTokoDashboard() {
  const currentPage = '/roles/kepala-toko'
  
  // State untuk data dashboard
  const [dashboardData, setDashboardData] = useState({
    totalMenus: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalEmployees: 0,
    todayOrders: 0,
    monthlyRevenue: 0,
    lowStockItems: 0,
    completedOrders: 0
  })
  
  const [topMenus, setTopMenus] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch menus
      const menusRes = await fetch('/api/menu')
      const menus = menusRes.ok ? await menusRes.json() : []
      
      // Fetch employees
      const employeesRes = await fetch('/api/users')
      const employees = employeesRes.ok ? await employeesRes.json() : []
      
      // Fetch orders/transactions
      const transactionsRes = await fetch('/api/report/transactions?period=today')
      const transactionsData = transactionsRes.ok ? await transactionsRes.json() : { stats: {}, transactions: [] }
      
      // Fetch ingredients for low stock check
      const ingredientsRes = await fetch('/api/ingredient')
      const ingredients = ingredientsRes.ok ? await ingredientsRes.json() : []
      
      // Calculate low stock items
      const lowStockCount = ingredients.filter(ing => ing.stock <= ing.minimumStock).length
      
      // Get recent orders (last 7)
      const recentOrdersData = transactionsData.transactions?.slice(0, 7) || []
      
      // Get top menus by calculating frequency from order items
      const menuFrequency = {}
      transactionsData.transactions?.forEach(transaction => {
        transaction.order?.orderItems?.forEach(item => {
          const menuId = item.menu.id
          if (!menuFrequency[menuId]) {
            menuFrequency[menuId] = {
              menu: item.menu,
              count: 0,
              totalRevenue: 0
            }
          }
          menuFrequency[menuId].count += item.quantity
          menuFrequency[menuId].totalRevenue += item.menu.price * item.quantity
        })
      })
      
      const topMenusData = Object.values(menuFrequency)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)

      setDashboardData({
        totalMenus: menus.length,
        totalOrders: transactionsData.stats?.totalTransactions || 0,
        totalRevenue: transactionsData.stats?.totalRevenue || 0,
        totalEmployees: employees.length,
        todayOrders: transactionsData.stats?.todayTransactions || 0,
        monthlyRevenue: transactionsData.stats?.monthRevenue || 0,
        lowStockItems: lowStockCount,
        completedOrders: transactionsData.transactions?.length || 0
      })
      
      setTopMenus(topMenusData)
      setRecentOrders(recentOrdersData)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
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
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMs = now - date
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60))

    if (diffInHours > 24) {
      const diffInDays = Math.floor(diffInHours / 24)
      return `${diffInDays} hari yang lalu`
    } else if (diffInHours > 0) {
      const remainingMinutes = diffInMinutes % 60
      return `${diffInHours} jam ${remainingMinutes} menit yang lalu`
    } else {
      return `${diffInMinutes} menit yang lalu`
    }
  }

  if (loading) {
    return (
      <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">Loading dashboard...</span>
        </div>
      </RoleLayout>
    )
  }

  return (
    <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Selamat Datang, Kepala Toko!</h2>
          <p className="text-gray-600">Kelola restoran Anda dengan efisien melalui dashboard ini.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <DashboardCard 
            icon="🍽️" 
            value={dashboardData.totalMenus.toString()} 
            label="Total Menu" 
            color="slate" 
          />
          <DashboardCard 
            icon="📦" 
            value={dashboardData.todayOrders.toString()} 
            label="Pesanan Hari Ini" 
            color="blue" 
          />
          <DashboardCard 
            icon="�" 
            value={formatCurrency(dashboardData.monthlyRevenue)} 
            label="Revenue Bulan Ini" 
            color="green" 
          />
          <DashboardCard 
            icon={dashboardData.lowStockItems > 0 ? "⚠️" : "✅"} 
            value={dashboardData.lowStockItems.toString()} 
            label="Stok Menipis" 
            color={dashboardData.lowStockItems > 0 ? "red" : "green"} 
          />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Menu Terlaris */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Menu Terlaris</h3>
              <button 
                onClick={() => window.location.href = '/roles/kepala-toko/lap-menu'}
                className="text-blue-600 text-sm hover:underline"
              >
                Detail
              </button>
            </div>
            <div className="space-y-4">
              {topMenus.length > 0 ? (
                topMenus.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl">
                      {item.menu.price <= 15000 ? '�' : 
                       item.menu.price <= 25000 ? '🍛' : '�'}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">{item.menu.name}</div>
                      <div className="text-sm text-gray-600">Terjual {item.count} kali</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-800">{formatCurrency(item.menu.price)}</div>
                      <div className="text-sm text-green-600">{formatCurrency(item.totalRevenue)}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  Belum ada data penjualan
                </div>
              )}
            </div>
          </div>

          {/* Pesanan Terakhir */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Transaksi Terakhir</h3>
              <button 
                onClick={() => window.location.href = '/roles/kepala-toko/lap-transaksi'}
                className="text-blue-600 text-sm hover:underline"
              >
                Detail
              </button>
            </div>
            <div className="space-y-4">
              {recentOrders.length > 0 ? (
                recentOrders.map((order, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">#{order.id}</span>
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">
                        Meja {order.order?.tableNumber} - {order.order?.waiter?.name || 'Waiter'}
                      </div>
                      <div className="text-sm text-gray-600">{formatDate(order.paidAt)}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-800">{formatCurrency(order.totalPrice)}</div>
                      <div className="text-xs text-green-600">Selesai</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  Belum ada transaksi hari ini
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button 
              onClick={() => window.location.href = '/roles/kepala-toko/lap-menu'}
              className="flex flex-col items-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <span className="text-2xl mb-2">🍽️</span>
              <span className="text-sm font-medium text-blue-800">Kelola Menu</span>
            </button>
            <button 
              onClick={() => window.location.href = '/roles/kepala-toko/lap-transaksi'}
              className="flex flex-col items-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <span className="text-2xl mb-2">💰</span>
              <span className="text-sm font-medium text-green-800">Laporan Transaksi</span>
            </button>
            <button 
              onClick={() => window.location.href = '/roles/kepala-toko/lap-bahan'}
              className="flex flex-col items-center p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors"
            >
              <span className="text-2xl mb-2">📦</span>
              <span className="text-sm font-medium text-yellow-800">Stok Bahan</span>
            </button>
            <button 
              onClick={() => window.location.href = '/roles/kepala-toko/Analisis-Penjualan'}
              className="flex flex-col items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <span className="text-2xl mb-2">📊</span>
              <span className="text-sm font-medium text-purple-800">Analisis Penjualan</span>
            </button>
            <button 
              onClick={() => window.location.href = '/admin/qr-generator'}
              className="flex flex-col items-center p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
            >
              <span className="text-2xl mb-2">📱</span>
              <span className="text-sm font-medium text-orange-800">QR Code Meja</span>
            </button>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
