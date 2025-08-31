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
import RoleLayout from '../../../../components/Layout/RoleLayout'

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

export default function AnalisisPenjualan() {
  const currentPage = '/roles/kepala-toko/Analisis-Penjualan'
  
  // Chart states
  const [monthlySales, setMonthlySales] = useState([])
  const [yearlySales, setYearlySales] = useState([])
  const [monthlyLabels, setMonthlyLabels] = useState([])
  const [yearlyLabels, setYearlyLabels] = useState([])
  const [loadingChart, setLoadingChart] = useState(true)
  
  // Summary states
  const [totalSalesThisMonth, setTotalSalesThisMonth] = useState(0)
  const [totalSalesThisYear, setTotalSalesThisYear] = useState(0)
  const [averageDailySales, setAverageDailySales] = useState(0)
  const [bestDayThisMonth, setBestDayThisMonth] = useState('')
  const [bestMonthThisYear, setBestMonthThisYear] = useState('')

  useEffect(() => {
    fetchSalesData()
  }, [])

  // Fetch sales data for charts
  const fetchSalesData = async () => {
    setLoadingChart(true)
    try {
      // Fetch monthly sales (per hari di bulan berjalan)
      const monthlyRes = await fetch('/api/report/sales?type=monthly')
      if (monthlyRes.ok) {
        const monthlyData = await monthlyRes.json()
        const labels = monthlyData.map(item => item.date)
        const sales = monthlyData.map(item => item.total)
        
        setMonthlyLabels(labels)
        setMonthlySales(sales)
        
        // Calculate monthly summary
        const totalMonth = sales.reduce((sum, val) => sum + val, 0)
        setTotalSalesThisMonth(totalMonth)
        setAverageDailySales(totalMonth / sales.length)
        
        // Find best day
        const maxSaleIndex = sales.indexOf(Math.max(...sales))
        setBestDayThisMonth(labels[maxSaleIndex] || '')
      }

      // Fetch yearly sales (per bulan di tahun berjalan)
      const yearlyRes = await fetch('/api/report/sales?type=yearly')
      if (yearlyRes.ok) {
        const yearlyData = await yearlyRes.json()
        const labels = yearlyData.map(item => item.month)
        const sales = yearlyData.map(item => item.total)
        
        setYearlyLabels(labels)
        setYearlySales(sales)
        
        // Calculate yearly summary
        const totalYear = sales.reduce((sum, val) => sum + val, 0)
        setTotalSalesThisYear(totalYear)
        
        // Find best month
        const maxSaleIndex = sales.indexOf(Math.max(...sales))
        setBestMonthThisYear(labels[maxSaleIndex] || '')
      }
    } catch (err) {
      console.error('Error fetching sales data:', err)
    } finally {
      setLoadingChart(false)
    }
  }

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
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Analisis Penjualan</h2>
          <p className="text-gray-600">Analisis data penjualan bulanan dan tahunan restoran.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-blue-600 text-xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalSalesThisMonth)}</p>
                <p className="text-gray-600">Penjualan Bulan Ini</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <span className="text-green-600 text-xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalSalesThisYear)}</p>
                <p className="text-gray-600">Penjualan Tahun Ini</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <span className="text-yellow-600 text-xl">📈</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(averageDailySales)}</p>
                <p className="text-gray-600">Rata-rata Harian</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <span className="text-purple-600 text-xl">🏆</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{bestDayThisMonth}</p>
                <p className="text-gray-600">Hari Terbaik Bulan Ini</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chart Penjualan Bulanan & Tahunan */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Penjualan Harian Bulan Ini</h3>
            {loadingChart ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-2">Loading chart...</span>
              </div>
            ) : (
              <div className="h-64">
                <Line
                  data={{
                    labels: monthlyLabels,
                    datasets: [
                      {
                        label: 'Penjualan (Rp)',
                        data: monthlySales,
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        fill: true,
                        tension: 0.4,
                      }
                    ]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { 
                        position: 'top',
                        display: false
                      },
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
                      },
                      x: {
                        title: {
                          display: true,
                          text: 'Tanggal'
                        }
                      }
                    },
                    elements: {
                      point: {
                        radius: 4,
                        hoverRadius: 6
                      }
                    }
                  }}
                />
              </div>
            )}
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Penjualan Bulanan Tahun Ini</h3>
            {loadingChart ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                <span className="ml-2">Loading chart...</span>
              </div>
            ) : (
              <div className="h-64">
                <Bar
                  data={{
                    labels: yearlyLabels,
                    datasets: [
                      {
                        label: 'Penjualan (Rp)',
                        data: yearlySales,
                        backgroundColor: 'rgba(139, 92, 246, 0.8)',
                        borderColor: 'rgba(139, 92, 246, 1)',
                        borderWidth: 1,
                      }
                    ]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { 
                        display: false 
                      },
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
                      },
                      x: {
                        title: {
                          display: true,
                          text: 'Bulan'
                        }
                      }
                    }
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Insight Penjualan Harian</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium text-gray-700">Hari terbaik bulan ini:</span>
                <span className="text-blue-600 font-semibold">{bestDayThisMonth || '-'}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-gray-700">Rata-rata penjualan harian:</span>
                <span className="text-green-600 font-semibold">{formatCurrency(averageDailySales)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium text-gray-700">Total hari ini bulan:</span>
                <span className="text-yellow-600 font-semibold">{monthlyLabels.length} hari</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Insight Penjualan Tahunan</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium text-gray-700">Bulan terbaik tahun ini:</span>
                <span className="text-purple-600 font-semibold">{bestMonthThisYear || '-'}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
                <span className="font-medium text-gray-700">Total penjualan tahun ini:</span>
                <span className="text-indigo-600 font-semibold">{formatCurrency(totalSalesThisYear)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
                <span className="font-medium text-gray-700">Rata-rata per bulan:</span>
                <span className="text-pink-600 font-semibold">{formatCurrency(totalSalesThisYear / 12)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Detail Penjualan Harian</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Penjualan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {monthlyLabels.map((date, index) => {
                  const sales = monthlySales[index]
                  const isAboveAverage = sales > averageDailySales
                  return (
                    <tr key={date} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(sales)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          isAboveAverage 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {isAboveAverage ? 'Di Atas Rata-rata' : 'Di Bawah Rata-rata'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
