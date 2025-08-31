"use client"
import React, { useState, useEffect } from 'react'
import { Line, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
)
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function LaporanMenu() {
  const currentPage = '/roles/kepala-toko/lap-menu'
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingMenu, setEditingMenu] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [priceFilter, setPriceFilter] = useState('ALL')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: ''
  })

  // Chart states
  const [monthlySales, setMonthlySales] = useState([])
  const [yearlySales, setYearlySales] = useState([])
  const [monthlyLabels, setMonthlyLabels] = useState([])
  const [yearlyLabels, setYearlyLabels] = useState([])
  const [loadingChart, setLoadingChart] = useState(true)

  // Fetch menus data
  const fetchMenus = async () => {
    try {
      setLoading(true)
      console.log('Fetching menus from /api/menu')
      const response = await fetch('/api/menu', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      console.log('Response status:', response.status)
      console.log('Response ok:', response.ok)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Raw data from API:', data)
        setMenus(data)
      } else {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
      }
    } catch (error) {
      console.error('Error fetching menus:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMenus()
    fetchSalesData()
  }, [])

  // Fetch sales data for charts
  const fetchSalesData = async () => {
    setLoadingChart(true)
    try {
      // Fetch monthly sales (per hari di bulan berjalan)
      const monthlyRes = await fetch('/api/report/sales?type=monthly')
      const monthlyData = monthlyRes.ok ? await monthlyRes.json() : []
      setMonthlyLabels(monthlyData.map(item => item.date))
      setMonthlySales(monthlyData.map(item => item.total))

      // Fetch yearly sales (per bulan di tahun berjalan)
      const yearlyRes = await fetch('/api/report/sales?type=yearly')
      const yearlyData = yearlyRes.ok ? await yearlyRes.json() : []
      setYearlyLabels(yearlyData.map(item => item.month))
      setYearlySales(yearlyData.map(item => item.total))
    } catch (err) {
      console.error('Error fetching sales data:', err)
    } finally {
      setLoadingChart(false)
    }
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingMenu ? `/api/menu/${editingMenu.id}` : '/api/menu'
      const method = editingMenu ? 'PUT' : 'POST'
      
      console.log(`Making ${method} request to ${url}`)
      console.log('Form data:', formData)
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price)
        })
      })

      console.log(`${method} Response status:`, response.status)
      
      if (response.ok) {
        const result = await response.json()
        console.log(`${method} successful:`, result)
        await fetchMenus()
        setShowModal(false)
        setEditingMenu(null)
        setFormData({ name: '', description: '', price: '' })
        alert(editingMenu ? 'Menu berhasil diupdate!' : 'Menu berhasil ditambahkan!')
      } else {
        const errorText = await response.text()
        console.error(`${method} Error:`, response.status, errorText)
        alert(`Error: ${errorText}`)
      }
    } catch (error) {
      console.error('Error saving menu:', error)
      alert(`Error: ${error.message}`)
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus menu ini?')) {
      try {
        console.log(`Making DELETE request to /api/menu/${id}`)
        const response = await fetch(`/api/menu/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        })
        
        console.log('DELETE Response status:', response.status)
        
        if (response.ok) {
          const result = await response.json()
          console.log('DELETE successful:', result)
          await fetchMenus()
          alert('Menu berhasil dihapus!')
        } else {
          const errorText = await response.text()
          console.error('DELETE Error:', response.status, errorText)
          alert(`Error: ${errorText}`)
        }
      } catch (error) {
        console.error('Error deleting menu:', error)
        alert(`Error: ${error.message}`)
      }
    }
  }

  // Handle edit
  const handleEdit = (menu) => {
    setEditingMenu(menu)
    setFormData({
      name: menu.name,
      description: menu.description || '',
      price: menu.price.toString()
    })
    setShowModal(true)
  }

  // Filter menus
  const filteredMenus = menus.filter(menu => {
    const matchesSearch = menu.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (menu.description && menu.description.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesPrice = 
      priceFilter === 'ALL' ||
      (priceFilter === 'CHEAP' && menu.price <= 15000) ||
      (priceFilter === 'MEDIUM' && menu.price > 15000 && menu.price <= 25000) ||
      (priceFilter === 'EXPENSIVE' && menu.price > 25000)
    
    return matchesSearch && matchesPrice
  })

  // Calculate statistics
  const totalMenus = menus.length
  const averagePrice = menus.length > 0 ? menus.reduce((sum, menu) => sum + menu.price, 0) / menus.length : 0
  const cheapMenus = menus.filter(menu => menu.price <= 15000).length
  const expensiveMenus = menus.filter(menu => menu.price > 25000).length

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  return (
    <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Laporan Menu</h2>
          <p className="text-gray-600">Kelola dan pantau menu restoran.</p>
        </div>

        {/* Chart Penjualan Bulanan & Tahunan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Penjualan Bulanan (per Hari)</h3>
            {loadingChart ? (
              <div>Loading chart...</div>
            ) : (
              <Line
                data={{
                  labels: monthlyLabels,
                  datasets: [
                    {
                      label: 'Penjualan (Rp)',
                      data: monthlySales,
                      borderColor: 'rgb(59, 130, 246)',
                      backgroundColor: 'rgba(59, 130, 246, 0.2)',
                      fill: true,
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { position: 'top' },
                    title: { display: false }
                  },
                  scales: {
                    y: { beginAtZero: true }
                  }
                }}
              />
            )}
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Penjualan Tahunan (per Bulan)</h3>
            {loadingChart ? (
              <div>Loading chart...</div>
            ) : (
              <Bar
                data={{
                  labels: yearlyLabels,
                  datasets: [
                    {
                      label: 'Penjualan (Rp)',
                      data: yearlySales,
                      backgroundColor: 'rgba(139, 92, 246, 0.6)',
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { display: false },
                    title: { display: false }
                  },
                  scales: {
                    y: { beginAtZero: true }
                  }
                }}
              />
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-blue-600 text-xl">🍽️</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{totalMenus}</p>
                <p className="text-gray-600">Total Menu</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <span className="text-green-600 text-xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(averagePrice)}</p>
                <p className="text-gray-600">Harga Rata-rata</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <span className="text-yellow-600 text-xl">🏷️</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{cheapMenus}</p>
                <p className="text-gray-600">Menu Murah</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <span className="text-purple-600 text-xl">⭐</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{expensiveMenus}</p>
                <p className="text-gray-600">Menu Premium</p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Daftar Menu</h3>
              <button 
                onClick={() => setShowModal(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600"
              >
                + Tambah Menu
              </button>
            </div>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Cari menu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <select 
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="ALL">Semua Harga</option>
                <option value="CHEAP">Murah (≤ 15k)</option>
                <option value="MEDIUM">Sedang (15k - 25k)</option>
                <option value="EXPENSIVE">Mahal (&gt; 25k)</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Menu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deskripsi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Harga</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span className="ml-2">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredMenus.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      Tidak ada data menu
                    </td>
                  </tr>
                ) : (
                  filteredMenus.map((menu) => (
                    <tr key={menu.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">
                              {menu.price <= 15000 ? '🍜' : 
                               menu.price <= 25000 ? '🍛' : '🥩'}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{menu.name}</div>
                            <div className="text-sm text-gray-500">ID: {menu.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {menu.description || 'Tidak ada deskripsi'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(menu.price)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          menu.price <= 15000 ? 'bg-green-100 text-green-800' :
                          menu.price <= 25000 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {menu.price <= 15000 ? 'Murah' :
                           menu.price <= 25000 ? 'Sedang' : 'Premium'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => handleEdit(menu)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(menu.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal untuk Create/Edit Menu */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {editingMenu ? 'Edit Menu' : 'Tambah Menu Baru'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Menu
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    min="0"
                    step="1000"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingMenu(null)
                      setFormData({ name: '', description: '', price: '' })
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    {editingMenu ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Menu Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Harga Menu</h3>
            <div className="space-y-3">
              {[
                { label: 'Murah (≤ 15k)', count: cheapMenus, color: 'bg-green-600' },
                { label: 'Sedang (15k - 25k)', count: menus.filter(m => m.price > 15000 && m.price <= 25000).length, color: 'bg-yellow-600' },
                { label: 'Premium (> 25k)', count: expensiveMenus, color: 'bg-red-600' }
              ].map((category) => {
                const percentage = totalMenus > 0 ? (category.count / totalMenus) * 100 : 0
                return (
                  <div key={category.label} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 w-32">{category.label}</span>
                    <div className="flex-1 mx-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${category.color}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-600 w-20 text-right">{category.count} menu</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Menu Terpopuler</h3>
            <div className="space-y-4">
              {menus
                .sort((a, b) => b.price - a.price)
                .slice(0, 4)
                .map((menu, index) => (
                  <div key={menu.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <span>
                          {menu.price <= 15000 ? '🍜' : 
                           menu.price <= 25000 ? '🍛' : '🥩'}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{menu.name}</div>
                        <div className="text-sm text-gray-600">{formatCurrency(menu.price)}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">
                        #{index + 1}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
