"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function KokiOrderListPage() {
  const currentPage = "/roles/koki/daftar-pesanan"
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)

  // Ambil daftar pesanan dari API
  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/order")
      if (res.ok) {
        const data = await res.json()
        setOrders(data)
      }
    } catch (err) {
      console.error("Gagal mengambil data pesanan:", err)
      alert("Gagal mengambil data pesanan")
    } finally {
      setLoading(false)
    }
  }

  // Update status item pesanan
  const updateItemStatus = async (orderItemId, newStatus) => {
    try {
      const res = await fetch("/api/orderItem", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: orderItemId,
          status: newStatus
        })
      })
      
      if (res.ok) {
        // Refresh data pesanan
        await fetchOrders()
      } else {
        alert("Gagal mengupdate status pesanan")
      }
    } catch (err) {
      console.error("Error updating status:", err)
      alert("Error: " + err.message)
    }
  }

  // Format status untuk tampilan
  const getItemStatusBadge = (status) => {
    const statusColors = {
      WAITING: "bg-yellow-100 text-yellow-800",
      COOKING: "bg-blue-100 text-blue-800",
      DONE: "bg-green-100 text-green-800"
    }
    
    const statusLabels = {
      WAITING: "Menunggu",
      COOKING: "Sedang Dibuat",
      DONE: "Selesai"
    }

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {statusLabels[status]}
      </span>
    )
  }

  // Get next status
  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case 'WAITING':
        return 'COOKING'
      case 'COOKING':
        return 'DONE'
      default:
        return null
    }
  }

  // Get next status label
  const getNextStatusLabel = (currentStatus) => {
    switch (currentStatus) {
      case 'WAITING':
        return 'Mulai Masak'
      case 'COOKING':
        return 'Selesai'
      default:
        return null
    }
  }

  // Filter dan kelompokkan pesanan berdasarkan status
  const groupedOrders = {
    WAITING: orders.filter(order => 
      order.orderItems?.some(item => item.status === 'WAITING')
    ),
    COOKING: orders.filter(order => 
      order.orderItems?.some(item => item.status === 'COOKING')
    ),
    DONE: orders.filter(order => 
      order.orderItems?.every(item => item.status === 'DONE')
    )
  }

  const renderOrderCard = (order) => (
    <div key={order.id} className="bg-white rounded-lg shadow-sm border p-4 mb-4">
      {/* Order Header */}
      <div className="flex justify-between items-center mb-3 pb-3 border-b">
        <div className="flex items-center gap-4">
          <h3 className="font-semibold text-lg">Pesanan #{order.id}</h3>
          <div className="text-sm text-gray-600">
            Meja {order.tableNumber}
          </div>
        </div>
        <div className="text-sm text-gray-500">
          {new Date(order.createdAt).toLocaleString("id-ID")}
        </div>
      </div>

      {/* Order Items */}
      <div className="space-y-3">
        {order.orderItems?.map((item) => (
          <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-b-0">
            <div className="flex-1">
              <div className="font-medium">{item.menu?.name}</div>
              <div className="text-sm text-gray-500">
                Quantity: {item.quantity}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {getItemStatusBadge(item.status)}
              {getNextStatus(item.status) && (
                <button
                  onClick={() => updateItemStatus(item.id, getNextStatus(item.status))}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                >
                  {getNextStatusLabel(item.status)}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Order Info */}
      {(order.waiter || order.customerName) && (
        <div className="mt-3 pt-3 border-t text-sm text-gray-600 space-y-1">
          {order.waiter && (
            <div>Waiter: {order.waiter.name}</div>
          )}
          {order.customerName && (
            <div>Pelanggan: {order.customerName}</div>
          )}
        </div>
      )}
    </div>
  )

  return (
    <RoleLayout role="KOKI" currentPage={currentPage}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Daftar Pesanan - Dapur</h2>
          <p className="text-gray-600">
            Kelola pesanan dari waiter dan update status memasak
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-500">Memuat data pesanan...</div>
          </div>
        )}

        {/* Orders in 3 columns */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Column 1: Menunggu */}
            <div className="space-y-4">
              <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400">
                <h3 className="font-semibold text-yellow-800 mb-2">
                  Menunggu ({groupedOrders.WAITING.length})
                </h3>
                <p className="text-sm text-yellow-700">Pesanan baru yang perlu diproses</p>
              </div>
              {groupedOrders.WAITING.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Tidak ada pesanan menunggu
                </div>
              ) : (
                groupedOrders.WAITING.map(renderOrderCard)
              )}
            </div>

            {/* Column 2: Sedang Dibuat */}
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                <h3 className="font-semibold text-blue-800 mb-2">
                  Sedang Dibuat ({groupedOrders.COOKING.length})
                </h3>
                <p className="text-sm text-blue-700">Pesanan yang sedang diproses</p>
              </div>
              {groupedOrders.COOKING.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Tidak ada pesanan sedang dibuat
                </div>
              ) : (
                groupedOrders.COOKING.map(renderOrderCard)
              )}
            </div>

            {/* Column 3: Selesai */}
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-400">
                <h3 className="font-semibold text-green-800 mb-2">
                  Selesai ({groupedOrders.DONE.length})
                </h3>
                <p className="text-sm text-green-700">Pesanan yang sudah siap disajikan</p>
              </div>
              {groupedOrders.DONE.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Tidak ada pesanan selesai
                </div>
              ) : (
                groupedOrders.DONE.map(renderOrderCard)
              )}
            </div>
          </div>
        )}

        {/* Refresh Button */}
        <div className="text-center pt-4">
          <button 
            onClick={fetchOrders}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
            disabled={loading}
          >
            {loading ? 'Memuat...' : 'Refresh Pesanan'}
          </button>
        </div>
      </div>
    </RoleLayout>
  )
}
