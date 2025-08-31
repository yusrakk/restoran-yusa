"use client"
import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from 'next/navigation'

function CustomerOrderContent() {
  const searchParams = useSearchParams()
  const tableNumber = searchParams.get('table') || '1'
  
  const [menus, setMenus] = useState([])
  const [orderItems, setOrderItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderComplete, setOrderComplete] = useState(null)
  const [selectedBank, setSelectedBank] = useState('bca') // Default bank

  // Ambil daftar menu dari API
  useEffect(() => {
    fetchMenus()
  }, [])

  const fetchMenus = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/menu")
      if (res.ok) {
        const data = await res.json()
        setMenus(data)
      }
    } catch (err) {
      console.error("Gagal mengambil data menu:", err)
      alert("Gagal mengambil data menu")
    } finally {
      setLoading(false)
    }
  }

  // Tambah item ke pesanan
  const addToOrder = (menu) => {
    const existingItem = orderItems.find(item => item.menuId === menu.id)
    
    if (existingItem) {
      setOrderItems(orderItems.map(item => 
        item.menuId === menu.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setOrderItems([...orderItems, {
        menuId: menu.id,
        menu: menu,
        quantity: 1
      }])
    }
  }

  // Kurangi item dari pesanan
  const removeFromOrder = (menuId) => {
    const existingItem = orderItems.find(item => item.menuId === menuId)
    
    if (existingItem && existingItem.quantity > 1) {
      setOrderItems(orderItems.map(item => 
        item.menuId === menuId 
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ))
    } else {
      setOrderItems(orderItems.filter(item => item.menuId !== menuId))
    }
  }

  // Hapus item dari pesanan
  const deleteFromOrder = (menuId) => {
    setOrderItems(orderItems.filter(item => item.menuId !== menuId))
  }

  // Hitung total harga
  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      return total + (item.menu.price * item.quantity)
    }, 0)
  }

  // Generate barcode/QR untuk pembayaran bank
  const generatePaymentQR = (bank, amount, orderId) => {
    const paymentData = `${bank.toUpperCase()}:${amount}:ORDER${orderId}:RESTORAN_YUSA`
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(paymentData)}`
  }

  // Get bank info
  const getBankInfo = (bank) => {
    const banks = {
      bca: { name: 'BCA', account: '1234567890', color: 'blue' },
      mandiri: { name: 'Mandiri', account: '0987654321', color: 'orange' },
      bri: { name: 'BRI', account: '1122334455', color: 'red' },
      bni: { name: 'BNI', account: '5544332211', color: 'green' },
      dana: { name: 'DANA', account: '081234567890', color: 'blue' },
      gopay: { name: 'GoPay', account: '081987654321', color: 'green' },
      ovo: { name: 'OVO', account: '081567891234', color: 'purple' }
    }
    return banks[bank] || banks.bca
  }

  // Submit pesanan
  const submitOrder = async () => {
    if (!customerName.trim()) {
      alert("Mohon isi nama pelanggan")
      return
    }

    if (orderItems.length === 0) {
      alert("Mohon pilih minimal 1 menu")
      return
    }

    setSubmitting(true)
    try {
      // Simpan customer info di localStorage untuk referensi
      const customerInfo = {
        name: customerName.trim(),
        table: tableNumber,
        paymentMethod: 'cashless',
        timestamp: new Date().toISOString()
      }
      localStorage.setItem(`customer_${tableNumber}`, JSON.stringify(customerInfo))

      // Buat pesanan
      const orderRes = await fetch("/api/customer/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: parseInt(tableNumber),
          customerName: customerName.trim(),
          paymentMethod: 'cashless',
          selectedBank: selectedBank,
          orderItems: orderItems.map(item => ({
            menuId: item.menuId,
            quantity: item.quantity
          }))
        })
      })

      if (orderRes.ok) {
        const orderData = await orderRes.json()
        
        // Auto create payment record (sudah bayar cashless)
        const paymentRes = await fetch("/api/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderData.order.id,
            totalPrice: calculateTotal(),
            isPaid: true,
            paymentMethod: 'cashless',
            bank: selectedBank
          })
        })

        // Set order complete dengan info pembayaran
        setOrderComplete({
          orderId: orderData.order.id,
          customerName: customerName.trim(),
          tableNumber: tableNumber,
          total: calculateTotal(),
          selectedBank: selectedBank,
          items: orderItems,
          paymentSuccess: paymentRes.ok
        })

        // Reset form tapi jangan reset nama customer
        setOrderItems([])
      } else {
        const errorData = await orderRes.json()
        alert(`Gagal membuat pesanan: ${errorData.error}`)
      }
    } catch (err) {
      console.error("Error submitting order:", err)
      alert("Terjadi kesalahan saat membuat pesanan")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Success Modal */}
      {orderComplete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-screen overflow-y-auto">
            <div className="text-center">
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Pesanan Berhasil!</h2>
              <div className="text-gray-600 space-y-2 mb-6">
                <p><strong>Nomor Pesanan:</strong> #{orderComplete.orderId}</p>
                <p><strong>Nama:</strong> {orderComplete.customerName}</p>
                <p><strong>Meja:</strong> {orderComplete.tableNumber}</p>
                <p><strong>Total:</strong> Rp {orderComplete.total.toLocaleString("id-ID")}</p>
              </div>
              
              {/* Payment QR Code */}
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <h3 className="font-bold text-lg mb-3">💳 Pembayaran Cashless</h3>
                
                <div className="flex justify-center mb-4">
                  <img
                    src={generatePaymentQR(orderComplete.selectedBank, orderComplete.total, orderComplete.orderId)}
                    alt="QR Code Pembayaran"
                    className="border-2 border-gray-300 rounded-lg"
                  />
                </div>
                
                <div className="text-center space-y-2">
                  <div className={`inline-block px-3 py-1 rounded-full text-white text-sm font-medium bg-${getBankInfo(orderComplete.selectedBank).color}-500`}>
                    {getBankInfo(orderComplete.selectedBank).name}
                  </div>
                  <p className="text-sm text-gray-700">
                    <strong>Nomor Rekening:</strong><br/>
                    {getBankInfo(orderComplete.selectedBank).account}
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>Atas Nama:</strong> Restoran Yusa
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>Jumlah:</strong> Rp {orderComplete.total.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg mb-4">
                <p className="text-sm text-green-700 font-medium mb-2">✅ Pembayaran Otomatis Dikonfirmasi</p>
                <p className="text-xs text-green-600">
                  Sistem telah otomatis mencatat pembayaran Anda. 
                  Pesanan akan segera diproses oleh dapur.
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => setOrderComplete(null)}
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Pesan Lagi
                </button>
                <p className="text-xs text-gray-500">
                  Scan QR code di atas untuk pembayaran.<br/>
                  Pesanan akan segera diproses. Terima kasih!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">R</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Restoran Yusa</h1>
                <p className="text-sm text-gray-600">Pesan Online - Meja {tableNumber}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-blue-600">Meja #{tableNumber}</div>
              <div className="text-sm text-gray-500">Scan & Order</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Customer Info */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Informasi Pelanggan</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Nama pelanggan"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                💳 Pilih Bank untuk Pembayaran Cashless
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'bca', name: 'BCA', color: 'blue' },
                  { value: 'mandiri', name: 'Mandiri', color: 'orange' },
                  { value: 'bri', name: 'BRI', color: 'red' },
                  { value: 'bni', name: 'BNI', color: 'green' },
                  { value: 'dana', name: 'DANA', color: 'blue' },
                  { value: 'gopay', name: 'GoPay', color: 'green' },
                  { value: 'ovo', name: 'OVO', color: 'purple' }
                ].map((bank) => (
                  <button
                    key={bank.value}
                    type="button"
                    onClick={() => setSelectedBank(bank.value)}
                    className={`p-2 border-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedBank === bank.value
                        ? `border-${bank.color}-500 bg-${bank.color}-50 text-${bank.color}-700`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {bank.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Pembayaran dilakukan dengan scan QR code setelah memesan
              </p>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        {orderItems.length > 0 && (
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Pesanan Anda</h2>
            <div className="space-y-3">
              {orderItems.map((item) => (
                <div key={item.menuId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{item.menu.name}</div>
                    <div className="text-sm text-gray-600">
                      Rp {item.menu.price.toLocaleString("id-ID")} x {item.quantity}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => removeFromOrder(item.menuId)}
                      className="w-8 h-8 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => addToOrder(item.menu)}
                      className="w-8 h-8 bg-green-500 text-white rounded-full hover:bg-green-600"
                    >
                      +
                    </button>
                    <button
                      onClick={() => deleteFromOrder(item.menuId)}
                      className="w-8 h-8 bg-gray-500 text-white rounded-full hover:bg-gray-600 ml-2"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-xl font-bold text-blue-600">
                  Rp {calculateTotal().toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <button
              onClick={submitOrder}
              disabled={submitting || !customerName.trim()}
              className="w-full mt-4 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {submitting ? "Memproses..." : `🛎️ Pesan & Bayar via ${getBankInfo(selectedBank).name}`}
            </button>
          </div>
        )}

        {/* Menu List */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Daftar Menu</h2>
          
          {loading && (
            <div className="text-center py-8">
              <div className="text-gray-500">Memuat menu...</div>
            </div>
          )}

          {!loading && menus.length === 0 && (
            <div className="text-center py-8">
              <div className="text-gray-500">Menu tidak tersedia</div>
            </div>
          )}

          {!loading && menus.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menus.map((menu) => {
                const orderItem = orderItems.find(item => item.menuId === menu.id)
                const quantity = orderItem ? orderItem.quantity : 0

                return (
                  <div key={menu.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-800">{menu.name}</h3>
                      {quantity > 0 && (
                        <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-sm">
                          {quantity}
                        </span>
                      )}
                    </div>
                    
                    {menu.description && (
                      <p className="text-sm text-gray-600 mb-2">{menu.description}</p>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-blue-600">
                        Rp {menu.price.toLocaleString("id-ID")}
                      </span>
                      
                      {quantity === 0 ? (
                        <button
                          onClick={() => addToOrder(menu)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                        >
                          + Tambah
                        </button>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => removeFromOrder(menu.id)}
                            className="w-8 h-8 bg-red-500 text-white rounded-full hover:bg-red-600"
                          >
                            −
                          </button>
                          <span className="w-8 text-center font-medium">{quantity}</span>
                          <button
                            onClick={() => addToOrder(menu)}
                            className="w-8 h-8 bg-green-500 text-white rounded-full hover:bg-green-600"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">📱 Cara Memesan & Bayar:</h3>
          <ol className="list-decimal list-inside text-sm text-blue-700 space-y-1">
            <li>Isi nama pelanggan di atas</li>
            <li>Pilih bank untuk pembayaran cashless</li>
            <li>Pilih menu yang diinginkan dengan menekan tombol "Tambah"</li>
            <li>Atur jumlah pesanan dengan tombol + dan -</li>
            <li>Periksa pesanan Anda di bagian "Pesanan Anda"</li>
            <li>Tekan "Pesan & Bayar" untuk submit pesanan</li>
            <li>Scan QR code yang muncul untuk pembayaran</li>
            <li>Pesanan otomatis dikonfirmasi setelah scan QR</li>
            <li>Tunggu makanan diantar ke meja Anda</li>
          </ol>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 pb-4">
          <p>Restoran Yusa - Pelayanan Terbaik untuk Anda</p>
          <p>Meja {tableNumber} | Scan QR Code untuk memesan</p>
        </div>
      </div>
    </div>
  )
}

export default function CustomerOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-600">Loading...</div>
        </div>
      </div>
    }>
      <CustomerOrderContent />
    </Suspense>
  )
}
