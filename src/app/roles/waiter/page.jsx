"use client"
import React from 'react'
import RoleLayout from '../../../components/Layout/RoleLayout'
import DashboardCard from '../../../components/Dashboard/DashboardCard'

export default function WaiterDashboard() {
  const currentPage = '/roles/waiter'

  return (
    <RoleLayout role="WAITER" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Pelayan</h2>
          <p className="text-gray-600">Kelola pesanan pelanggan dan koordinasi dengan dapur.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard 
            icon="🏪" 
            value="8/12" 
            label="Meja Terisi" 
            color="blue" 
          />
          <DashboardCard 
            icon="📝" 
            value="15" 
            label="Pesanan Aktif" 
            color="orange" 
          />
          <DashboardCard 
            icon="🍽️" 
            value="23" 
            label="Siap Disajikan" 
            color="green" 
          />
          <DashboardCard 
            icon="💰" 
            value="Rp 1.2M" 
            label="Total Penjualan" 
            color="purple" 
          />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Table Status */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Status Meja</h3>
              <button className="text-blue-600 text-sm hover:underline">Kelola Meja</button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { number: 1, status: 'occupied', customer: 'Familie A', time: '45 min' },
                { number: 2, status: 'occupied', customer: 'Pasangan B', time: '20 min' },
                { number: 3, status: 'available', customer: null, time: null },
                { number: 4, status: 'occupied', customer: 'Grup C', time: '30 min' },
                { number: 5, status: 'reserved', customer: 'Booking D', time: '15:30' },
                { number: 6, status: 'available', customer: null, time: null },
                { number: 7, status: 'occupied', customer: 'Familie E', time: '60 min' },
                { number: 8, status: 'cleaning', customer: null, time: null },
                { number: 9, status: 'available', customer: null, time: null }
              ].map((table, index) => (
                <div key={index} className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  table.status === 'occupied' ? 'bg-red-50 border-red-200' :
                  table.status === 'reserved' ? 'bg-yellow-50 border-yellow-200' :
                  table.status === 'cleaning' ? 'bg-blue-50 border-blue-200' :
                  'bg-green-50 border-green-200 hover:bg-green-100'
                }`}>
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-800">Meja {table.number}</div>
                    <div className={`text-xs px-2 py-1 rounded-full mt-2 ${
                      table.status === 'occupied' ? 'bg-red-100 text-red-800' :
                      table.status === 'reserved' ? 'bg-yellow-100 text-yellow-800' :
                      table.status === 'cleaning' ? 'bg-blue-100 text-blue-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {table.status === 'occupied' ? 'Terisi' :
                       table.status === 'reserved' ? 'Booking' :
                       table.status === 'cleaning' ? 'Bersih' : 'Kosong'}
                    </div>
                    {table.customer && (
                      <div className="text-xs text-gray-600 mt-1">{table.customer}</div>
                    )}
                    {table.time && (
                      <div className="text-xs text-gray-500">{table.time}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Status */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Status Pesanan</h3>
              <button className="text-blue-600 text-sm hover:underline">Lihat Semua</button>
            </div>
            <div className="space-y-4">
              {[
                { order: '#O001', table: 'Meja 1', status: 'ready', items: '3 items', time: '2 min' },
                { order: '#O002', table: 'Meja 4', status: 'cooking', items: '2 items', time: '8 min' },
                { order: '#O003', table: 'Meja 7', status: 'ready', items: '4 items', time: '1 min' },
                { order: '#O004', table: 'Meja 2', status: 'pending', items: '2 items', time: '15 min' },
                { order: '#O005', table: 'Meja 5', status: 'cooking', items: '1 item', time: '5 min' }
              ].map((order, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      order.status === 'ready' ? 'bg-green-500' :
                      order.status === 'cooking' ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}></div>
                    <div>
                      <div className="font-medium text-gray-800">{order.order} • {order.table}</div>
                      <div className="text-sm text-gray-600">{order.items} • {order.time}</div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {order.status === 'ready' && (
                      <button className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">
                        Antar
                      </button>
                    )}
                    {order.status === 'cooking' && (
                      <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm">
                        Memasak
                      </span>
                    )}
                    {order.status === 'pending' && (
                      <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600">
                        Konfirmasi
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
              <div className="text-2xl mb-2">📝</div>
              <div className="text-sm font-medium">Pesanan Baru</div>
            </button>
            <button className="p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
              <div className="text-2xl mb-2">🍽️</div>
              <div className="text-sm font-medium">Antar Makanan</div>
            </button>
            <button className="p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
              <div className="text-2xl mb-2">🧾</div>
              <div className="text-sm font-medium">Cetak Bill</div>
            </button>
            <button className="p-4 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">
              <div className="text-2xl mb-2">🏪</div>
              <div className="text-sm font-medium">Reset Meja</div>
            </button>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Ringkasan Performa Hari Ini</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">42</div>
              <div className="text-sm text-gray-600">Pesanan Dilayani</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">38</div>
              <div className="text-sm text-gray-600">Pesanan Selesai</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">Rp 1.2M</div>
              <div className="text-sm text-gray-600">Total Penjualan</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">4.8</div>
              <div className="text-sm text-gray-600">Rating Layanan</div>
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
