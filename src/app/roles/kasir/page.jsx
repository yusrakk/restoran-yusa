"use client"
import React from 'react'
import RoleLayout from '../../../components/Layout/RoleLayout'
import DashboardCard from '../../../components/Dashboard/DashboardCard'

export default function KasirDashboard() {
  const currentPage = '/roles/kasir'

  return (
    <RoleLayout role="KASIR" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Kasir</h2>
          <p className="text-gray-600">Kelola transaksi dan pembayaran pelanggan dengan mudah.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard 
            icon="💰" 
            value="125" 
            label="Transaksi Hari Ini" 
            color="green" 
          />
          <DashboardCard 
            icon="🧾" 
            value="Rp 2.5M" 
            label="Total Penjualan" 
            color="blue" 
          />
          <DashboardCard 
            icon="⏰" 
            value="8" 
            label="Pesanan Pending" 
            color="orange" 
          />
          <DashboardCard 
            icon="✅" 
            value="92%" 
            label="Transaksi Berhasil" 
            color="purple" 
          />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Transaksi Terbaru */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Transaksi Terbaru</h3>
              <button className="text-blue-600 text-sm hover:underline">Lihat Semua</button>
            </div>
            <div className="space-y-4">
              {[
                { id: '#T001', customer: 'Meja 5', items: '3 items', amount: 'Rp. 150.000', status: 'Selesai', time: '13:45' },
                { id: '#T002', customer: 'Meja 2', items: '2 items', amount: 'Rp. 85.000', status: 'Proses', time: '13:30' },
                { id: '#T003', customer: 'Takeaway', items: '1 item', amount: 'Rp. 45.000', status: 'Selesai', time: '13:15' },
                { id: '#T004', customer: 'Meja 8', items: '4 items', amount: 'Rp. 220.000', status: 'Pending', time: '13:00' }
              ].map((transaction, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">{transaction.id.slice(-2)}</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{transaction.customer}</div>
                      <div className="text-sm text-gray-600">{transaction.items} • {transaction.time}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-800">{transaction.amount}</div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      transaction.status === 'Selesai' ? 'bg-green-100 text-green-800' :
                      transaction.status === 'Proses' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {transaction.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Metode Pembayaran */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Metode Pembayaran Hari Ini</h3>
            </div>
            <div className="space-y-4">
              {[
                { method: 'Tunai', count: '65 transaksi', amount: 'Rp. 1.200.000', percentage: '65%', color: 'bg-blue-500' },
                { method: 'Kartu Debit', count: '35 transaksi', amount: 'Rp. 800.000', percentage: '25%', color: 'bg-green-500' },
                { method: 'E-Wallet', count: '25 transaksi', amount: 'Rp. 500.000', percentage: '10%', color: 'bg-purple-500' }
              ].map((payment, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${payment.color}`}></div>
                      <span className="font-medium text-gray-800">{payment.method}</span>
                    </div>
                    <span className="text-sm text-gray-600">{payment.percentage}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{payment.count}</span>
                    <span className="font-semibold">{payment.amount}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${payment.color}`} 
                      style={{ width: payment.percentage }}
                    ></div>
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
            <a 
              href="/roles/kasir/pembayaran" 
              className="p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors block text-center"
            >
              <div className="text-2xl mb-2">💳</div>
              <div className="text-sm font-medium">Pembayaran</div>
            </a>
            <a 
              href="/roles/kasir/riwayat-transaksi" 
              className="p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors block text-center"
            >
              <div className="text-2xl mb-2">🧾</div>
              <div className="text-sm font-medium">Riwayat Transaksi</div>
            </a>
            <button className="p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
              <div className="text-2xl mb-2">💰</div>
              <div className="text-sm font-medium">Tutup Kasir</div>
            </button>
            <button className="p-4 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">
              <div className="text-2xl mb-2">📊</div>
              <div className="text-sm font-medium">Laporan</div>
            </button>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
