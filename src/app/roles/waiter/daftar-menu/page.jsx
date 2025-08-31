"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function WaiterOrderPage() {
  const currentPage = "/roles/waiter/daftar-menu"
  const [menus, setMenus] = useState([])
  const [tableNumber, setTableNumber] = useState("")
  const [orderItems, setOrderItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  // Ambil data user yang login
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setCurrentUser(JSON.parse(userData))
    }
  }, [])

  // Ambil daftar menu dari API
  useEffect(() => {
    async function fetchMenus() {
      setLoading(true)
      try {
        const res = await fetch("/api/menu")
        if (res.ok) {
          const data = await res.json()
          setMenus(data)
        }
      } catch (err) {
        alert("Gagal mengambil data menu")
      } finally {
        setLoading(false)
      }
    }
    fetchMenus()
  }, [])

  // Tambah menu ke pesanan
  const addToOrder = (menu) => {
    setOrderItems((prev) => {
      const exist = prev.find((item) => item.menuId === menu.id)
      if (exist) {
        return prev.map((item) =>
          item.menuId === menu.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { menuId: menu.id, name: menu.name, quantity: 1 }]
    })
  }

  // Hapus menu dari pesanan
  const removeFromOrder = (menuId) => {
    setOrderItems((prev) => prev.filter((item) => item.menuId !== menuId))
  }

  // Update jumlah pesanan
  const updateQuantity = (menuId, qty) => {
    setOrderItems((prev) =>
      prev.map((item) =>
        item.menuId === menuId ? { ...item, quantity: qty } : item
      )
    )
  }

  // Kirim pesanan ke daftar pesanan dan dapur (koki)
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!tableNumber || orderItems.length === 0) {
      alert("Isi nomor meja dan pilih menu")
      return
    }
    
    if (!currentUser) {
      alert("Data user tidak ditemukan. Silakan login ulang.")
      return
    }
    
    setLoading(true)
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber,
          waiterId: currentUser.id, // Kirim ID user yang sedang login
          items: orderItems.map((item) => ({
            menuId: item.menuId,
            quantity: item.quantity,
          })),
        }),
      })
      
      if (res.ok) {
        setSuccess(true)
        setOrderItems([])
        setTableNumber("")
        // Auto-hide success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await res.json()
        alert(`Gagal mengirim pesanan: ${errorData.error || 'Unknown error'}`)
      }
    } catch (err) {
      console.error("Error submitting order:", err)
      alert("Error: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <RoleLayout role="WAITER" currentPage={currentPage}>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Catat Pesanan Pelanggan</h2>
              <p className="text-gray-600">
                Pilih menu yang diminta pelanggan, isi nomor meja, lalu kirim pesanan ke dapur.
              </p>
            </div>
            {currentUser && (
              <div className="text-right">
                <div className="text-sm text-gray-500">Waiter</div>
                <div className="font-semibold text-blue-600">{currentUser.name}</div>
              </div>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nomor Meja */}
            <div>
              <label className="block text-sm font-medium mb-2">Nomor Meja</label>
              <input
                type="number"
                min="1"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            {/* Pilih Menu */}
            <div>
              <label className="block text-sm font-medium mb-2">Pilih Menu</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {menus.map((menu) => (
                  <div key={menu.id} className="border rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{menu.name}</div>
                      <div className="text-sm text-gray-500">{menu.description}</div>
                      <div className="text-blue-600 font-bold mt-1">
                        Rp {menu.price?.toLocaleString("id-ID")}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      onClick={() => addToOrder(menu)}
                    >
                      Tambah
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {/* Daftar Pesanan */}
            {orderItems.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">Pesanan</label>
                <div className="space-y-2">
                  {orderItems.map((item) => (
                    <div key={item.menuId} className="flex items-center gap-3">
                      <span className="font-medium">{item.name}</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.menuId, parseInt(e.target.value) || 1)
                        }
                        className="w-16 px-2 py-1 border rounded"
                      />
                      <button
                        type="button"
                        className="text-red-600 hover:underline text-sm"
                        onClick={() => removeFromOrder(item.menuId)}
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Tombol Kirim */}
            <div className="flex justify-end gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                disabled={loading}
              >
                {loading ? "Mengirim..." : "Kirim ke Dapur"}
              </button>
            </div>
            {/* Notifikasi sukses */}
            {success && (
              <div className="text-green-600 mt-2">
                Pesanan berhasil dikirim! Pesanan masuk ke daftar pesanan dan dapur.
              </div>
            )}
          </form>
        </div>
      </div>
    </RoleLayout>
  )
}
