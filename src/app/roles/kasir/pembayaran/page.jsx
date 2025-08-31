"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function KasirPembayaranPage() {
  const currentPage = "/roles/kasir/pembayaran"
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState({})
  const [currentUser, setCurrentUser] = useState(null)
  const [showReceipt, setShowReceipt] = useState(null)

  // Ambil data user dari localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setCurrentUser(JSON.parse(userData))
    }
  }, [])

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
        // Tampilkan semua pesanan seperti di waiter
        setOrders(data)
      }
    } catch (err) {
      console.error("Gagal mengambil data pesanan:", err)
      alert("Gagal mengambil data pesanan")
    } finally {
      setLoading(false)
    }
  }

  // Handle payment
  const handlePayment = async (order) => {
    const orderId = order.id
    setPaymentLoading(prev => ({ ...prev, [orderId]: true }))

    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderId,
          totalPrice: calculateTotal(order.orderItems || []),
          isPaid: true
        })
      })

      if (res.ok) {
        const paymentData = await res.json()
        await fetchOrders() // Refresh data
        setShowReceipt({
          ...order,
          payment: paymentData.payment,
          paymentTime: new Date().toLocaleString("id-ID")
        })
        alert("Pembayaran berhasil diproses!")
      } else {
        const errorData = await res.json()
        alert(`Gagal memproses pembayaran: ${errorData.error || 'Unknown error'}`)
      }
    } catch (err) {
      console.error("Error processing payment:", err)
      alert("Error: " + err.message)
    } finally {
      setPaymentLoading(prev => ({ ...prev, [orderId]: false }))
    }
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

  // Get payment status badge
  const getPaymentStatusBadge = (order) => {
    if (isOrderPaid(order)) {
      return (
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          ✅ Sudah Bayar
        </span>
      )
    } else {
      return (
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
          💳 Belum Bayar
        </span>
      )
    }
  }

  // Print receipt
  const printReceipt = (order) => {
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
            <p>No. ${order.id} | Meja ${order.tableNumber}</p>
            <p>${order.paymentTime || new Date(order.payment.paidAt).toLocaleString("id-ID")}</p>
          </div>
          
          <div class="items">
            ${order.orderItems.map(item => `
              <div class="item">
                <span>${item.menu.name} (${item.quantity}x)</span>
                <span>Rp ${(item.menu.price * item.quantity).toLocaleString("id-ID")}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="total">
            <div class="item">
              <span>TOTAL:</span>
              <span>Rp ${calculateTotal(order.orderItems).toLocaleString("id-ID")}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>Kasir: ${currentUser?.name || 'System'}</p>
            <p>Terima kasih atas kunjungan Anda!</p>
          </div>
        </body>
      </html>
    `
    receiptWindow.document.write(receiptContent)
    receiptWindow.document.close()
    receiptWindow.print()
  }

  return (
    <RoleLayout role="KASIR" currentPage={currentPage}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Daftar Pesanan & Pembayaran</h2>
          <p className="text-gray-600">
            Pantau semua pesanan dan proses pembayaran untuk pesanan yang sudah selesai
          </p>
          {currentUser && (
            <div className="mt-2 text-sm text-blue-600">
              Kasir: {currentUser.name}
            </div>
          )}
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
            <div className="text-sm text-gray-400">
              Pesanan akan muncul di sini setelah waiter membuat pesanan
            </div>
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
                      <div className="font-semibold text-lg">Total Pembayaran:</div>
                      <div className="font-bold text-xl text-blue-600">
                        Rp {calculateTotal(order.orderItems || []).toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>

                  {/* Payment Info */}
                  {isOrderPaid(order) && order.payment && (
                    <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-green-700">
                        <div className="font-medium text-lg mb-2">✅ Pembayaran Berhasil</div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="font-medium">Waktu Pembayaran:</div>
                            <div>{new Date(order.payment.paidAt).toLocaleString("id-ID")}</div>
                          </div>
                          <div>
                            <div className="font-medium">Total Dibayar:</div>
                            <div>Rp {order.payment.totalPrice?.toLocaleString("id-ID")}</div>
                          </div>
                          <div>
                            <div className="font-medium">Kasir:</div>
                            <div>{order.payment.cashier?.name || 'System'}</div>
                          </div>
                          <div>
                            <div className="font-medium">Waiter:</div>
                            <div>{order.waiter?.name || '-'}</div>
                          </div>
                        </div>
                        <div className="mt-3">
                          <button
                            onClick={() => printReceipt(order)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                          >
                            🖨️ Cetak Struk
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Payment Button */}
                  {!isOrderPaid(order) && order.status === 'DONE' && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                          Pesanan siap untuk dibayar
                        </div>
                        <button
                          onClick={() => handlePayment(order)}
                          disabled={paymentLoading[order.id]}
                          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 font-medium"
                        >
                          {paymentLoading[order.id] ? "Memproses..." : "💳 Proses Pembayaran"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Info untuk pesanan yang belum selesai */}
                  {!isOrderPaid(order) && order.status !== 'DONE' && (
                    <div className="mt-2 p-3 bg-yellow-50 rounded-lg">
                      <div className="text-sm text-yellow-700">
                        <div className="font-medium">⏳ Menunggu pesanan selesai</div>
                        <div>Tombol pembayaran akan muncul setelah semua item selesai dimasak</div>
                      </div>
                    </div>
                  )}

                  {/* Order Info */}
                  {(order.waiter || order.customerName) && (
                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                      {order.waiter && (
                        <div>Waiter: {order.waiter.name}</div>
                      )}
                      {order.customerName && (
                        <div>Pelanggan: {order.customerName}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold">Struk Pembayaran</h3>
              <div className="text-sm text-gray-600">Pesanan #{showReceipt.id}</div>
            </div>
            
            <div className="border p-4 rounded bg-gray-50 font-mono text-sm">
              <div className="text-center border-b pb-2 mb-2">
                <div className="font-bold">RESTORAN YUSA</div>
                <div>Meja {showReceipt.tableNumber}</div>
                <div>{showReceipt.paymentTime}</div>
              </div>
              
              {showReceipt.orderItems?.map((item) => (
                <div key={item.id} className="flex justify-between py-1">
                  <span>{item.menu.name} ({item.quantity}x)</span>
                  <span>Rp {(item.menu.price * item.quantity).toLocaleString("id-ID")}</span>
                </div>
              ))}
              
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold">
                  <span>TOTAL:</span>
                  <span>Rp {calculateTotal(showReceipt.orderItems).toLocaleString("id-ID")}</span>
                </div>
              </div>
              
              <div className="text-center border-t pt-2 mt-2">
                <div>Kasir: {currentUser?.name}</div>
                <div className="text-xs">Terima kasih!</div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => printReceipt(showReceipt)}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                🖨️ Cetak
              </button>
              <button
                onClick={() => setShowReceipt(null)}
                className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </RoleLayout>
  )
}
