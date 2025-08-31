"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function WaiterOrderListPage() {
  const currentPage = "/roles/waiter/pesanan"
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [customerInfo, setCustomerInfo] = useState({}) // Store customer info by orderId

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
        
        // Fetch customer info for each order
        const customerInfoPromises = data.map(async (order) => {
          try {
            const customerRes = await fetch(`/api/customer/info?orderId=${order.id}`)
            if (customerRes.ok) {
              const customerData = await customerRes.json()
              return { orderId: order.id, ...customerData }
            }
          } catch (err) {
            console.error(`Failed to fetch customer info for order ${order.id}:`, err)
          }
          return { orderId: order.id, found: false }
        })
        
        const customerInfoResults = await Promise.all(customerInfoPromises)
        const customerInfoMap = {}
        customerInfoResults.forEach(info => {
          customerInfoMap[info.orderId] = info
        })
        setCustomerInfo(customerInfoMap)
      }
    } catch (err) {
      console.error("Gagal mengambil data pesanan:", err)
      alert("Gagal mengambil data pesanan")
    } finally {
      setLoading(false)
    }
  }

  // Format status untuk tampilan
  const getStatusBadge = (status) => {
    const statusColors = {
      PENDING: "bg-yellow-100 text-yellow-800",
      PROCESSING: "bg-blue-100 text-blue-800", 
      DONE: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800"
    }
    
    const statusLabels = {
      PENDING: "Menunggu",
      PROCESSING: "Diproses",
      DONE: "Selesai",
      CANCELLED: "Dibatalkan"
    }

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {statusLabels[status]}
      </span>
    )
  }

  // Format status item untuk tampilan
  const getItemStatusBadge = (status) => {
    const statusColors = {
      WAITING: "bg-gray-100 text-gray-800",
      COOKING: "bg-orange-100 text-orange-800",
      DONE: "bg-green-100 text-green-800"
    }
    
    const statusLabels = {
      WAITING: "Menunggu",
      COOKING: "Sedang Dimasak",
      DONE: "Selesai"
    }

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {statusLabels[status]}
      </span>
    )
  }

  // Hitung total harga pesanan
  const calculateTotal = (orderItems) => {
    return orderItems.reduce((total, item) => {
      return total + (item.menu.price * item.quantity)
    }, 0)
  }

  // Check if order is paid
  const isOrderPaid = (order) => {
    return order.payment && order.payment.paidAt
  }

  // Get payment status badge
  const getPaymentStatusBadge = (order) => {
    if (isOrderPaid(order)) {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          ✅ Sudah Bayar
        </span>
      )
    } else {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          ❌ Belum Bayar
        </span>
      )
    }
  }

  return (
    <RoleLayout role="WAITER" currentPage={currentPage}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Daftar Pesanan</h2>
          <p className="text-gray-600">
            Kelola dan pantau semua pesanan yang telah dibuat
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-500">Memuat data pesanan...</div>
          </div>
        )}

        {/* Orders List */}
        {!loading && orders.length === 0 && (
          <div className="bg-white p-8 rounded-lg shadow-sm text-center">
            <div className="text-gray-500 mb-4">Belum ada pesanan</div>
            <a 
              href="/roles/waiter/daftar-menu"
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Buat Pesanan Baru
            </a>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm border">
                {/* Order Header */}
                <div className="p-4 border-b bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <h3 className="font-semibold text-lg">Pesanan #{order.id}</h3>
                      <div className="text-sm text-gray-600">
                        Meja {order.tableNumber}
                      </div>
                      {getStatusBadge(order.status)}
                      {getPaymentStatusBadge(order)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-4">
                  <div className="space-y-3">
                    {order.orderItems?.map((item) => (
                      <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-b-0">
                        <div className="flex-1">
                          <div className="font-medium">{item.menu?.name}</div>
                          <div className="text-sm text-gray-500">
                            {item.quantity} x Rp {item.menu?.price?.toLocaleString("id-ID")}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {getItemStatusBadge(item.status)}
                          <div className="font-medium">
                            Rp {(item.menu?.price * item.quantity)?.toLocaleString("id-ID")}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Total */}
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <div className="font-semibold">Total Pesanan:</div>
                      <div className="font-bold text-lg text-blue-600">
                        Rp {calculateTotal(order.orderItems || []).toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>

                  {/* Payment Info */}
                  {isOrderPaid(order) && order.payment && (
                    <div className="mt-2 p-3 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-700">
                        <div className="font-medium">Pembayaran berhasil</div>
                        <div>Dibayar pada: {new Date(order.payment.paidAt).toLocaleString("id-ID")}</div>
                        <div>Total: Rp {order.payment.totalPrice?.toLocaleString("id-ID")}</div>
                        {order.payment.cashier && (
                          <div>Kasir: {order.payment.cashier.name}</div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Payment Status Info */}
                  {!isOrderPaid(order) && (
                    <div className="mt-2 p-3 bg-yellow-50 rounded-lg">
                      <div className="text-sm text-yellow-700">
                        <div className="font-medium">💰 Status Pembayaran: Belum Bayar</div>
                        <div>Pesanan ini belum dibayar oleh pelanggan</div>
                      </div>
                    </div>
                  )}

                  {/* Customer & Payment Info */}
                  <div className="mt-2 text-sm text-gray-600 space-y-1">
                    {order.waiter && (
                      <div>Waiter: {order.waiter.name}</div>
                    )}
                    {customerInfo[order.id]?.found && (
                      <>
                        {customerInfo[order.id].customerName && (
                          <div>Pelanggan: {customerInfo[order.id].customerName}</div>
                        )}
                        {customerInfo[order.id].paymentMethod && (
                          <div className="flex items-center gap-2">
                            <span>Pembayaran:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              customerInfo[order.id].paymentMethod === 'cashless' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-green-100 text-green-800'
                            }`}>
                              💳 Cashless
                              {customerInfo[order.id].selectedBank && 
                                ` - ${customerInfo[order.id].selectedBank.toUpperCase()}`
                              }
                            </span>
                            {customerInfo[order.id].autoPayment && (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                ✅ Auto Paid
                              </span>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Button */}
        <div className="text-center pt-4">
          <a 
            href="/roles/waiter/daftar-menu"
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 inline-block"
          >
            Buat Pesanan Baru
          </a>
        </div>
      </div>
    </RoleLayout>
  )
}
