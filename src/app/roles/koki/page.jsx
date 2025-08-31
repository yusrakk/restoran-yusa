"use client"
import React from 'react'
import RoleLayout from '../../../components/Layout/RoleLayout'
import DashboardCard from '../../../components/Dashboard/DashboardCard'

export default function KokiDashboard() {
  const currentPage = '/roles/koki'

  return (
    <RoleLayout role="KOKI" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Dapur</h2>
          <p className="text-gray-600">Kelola pesanan dan pantau operasional dapur dengan efisien.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard 
            icon="🔥" 
            value="12" 
            label="Pesanan Aktif" 
            color="orange" 
          />
          <DashboardCard 
            icon="✅" 
            value="85" 
            label="Pesanan Selesai" 
            color="green" 
          />
          <DashboardCard 
            icon="⏱️" 
            value="8 min" 
            label="Rata-rata Waktu" 
            color="blue" 
          />
          <DashboardCard 
            icon="📦" 
            value="23" 
            label="Bahan Tersedia" 
            color="purple" 
          />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Order Queue */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Antrian Pesanan</h3>
              <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded-full">12 Menunggu</span>
            </div>
            <div className="space-y-4">
              {[
                { order: '#O001', table: 'Meja 5', items: ['Nasi Goreng Special', 'Teh Manis'], time: '5 min', priority: 'Tinggi' },
                { order: '#O002', table: 'Meja 2', items: ['Ayam Penyet', 'Es Jeruk'], time: '3 min', priority: 'Sedang' },
                { order: '#O003', table: 'Takeaway', items: ['Kentang Goreng'], time: '2 min', priority: 'Rendah' },
                { order: '#O004', table: 'Meja 8', items: ['Nasi Goreng', 'Ayam Penyet', 'Jus Jeruk'], time: '1 min', priority: 'Tinggi' }
              ].map((order, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-semibold text-gray-800">{order.order}</span>
                      <span className="text-gray-600">• {order.table}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.priority === 'Tinggi' ? 'bg-red-100 text-red-800' :
                        order.priority === 'Sedang' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {order.priority}
                      </span>
                      <span className="text-sm text-gray-600">{order.time}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="text-sm text-gray-700">• {item}</div>
                    ))}
                  </div>
                  <div className="flex space-x-2 mt-3">
                    <button className="flex-1 bg-green-500 text-white py-2 px-3 rounded text-sm hover:bg-green-600">
                      Selesai
                    </button>
                    <button className="flex-1 bg-yellow-500 text-white py-2 px-3 rounded text-sm hover:bg-yellow-600">
                      Proses
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inventory Status */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Status Bahan</h3>
              <button className="text-blue-600 text-sm hover:underline">Kelola Stok</button>
            </div>
            <div className="space-y-4">
              {[
                { ingredient: 'Beras', stock: '25 kg', status: 'Aman', color: 'bg-green-500' },
                { ingredient: 'Ayam', stock: '15 kg', status: 'Aman', color: 'bg-green-500' },
                { ingredient: 'Minyak Goreng', stock: '3 L', status: 'Rendah', color: 'bg-yellow-500' },
                { ingredient: 'Telur', stock: '2 kg', status: 'Habis', color: 'bg-red-500' },
                { ingredient: 'Cabai', stock: '8 kg', status: 'Aman', color: 'bg-green-500' },
                { ingredient: 'Kentang', stock: '12 kg', status: 'Aman', color: 'bg-green-500' }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                    <div>
                      <div className="font-medium text-gray-800">{item.ingredient}</div>
                      <div className="text-sm text-gray-600">Stok: {item.stock}</div>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    item.status === 'Aman' ? 'bg-green-100 text-green-800' :
                    item.status === 'Rendah' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kitchen Performance */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Performa Dapur Hari Ini</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">85</div>
              <div className="text-sm text-gray-600">Pesanan Selesai</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">8:30</div>
              <div className="text-sm text-gray-600">Rata-rata Waktu Masak</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">96%</div>
              <div className="text-sm text-gray-600">Tingkat Kepuasan</div>
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
