"use client"

export default function CustomerOrderTestPage() {
  const testUrls = [
    { table: 1, url: '/customer/order?table=1' },
    { table: 5, url: '/customer/order?table=5' },
    { table: 10, url: '/customer/order?table=10' },
    { table: 15, url: '/customer/order?table=15' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Testing Halaman Customer Order</h1>
          <p className="text-gray-600">
            Test halaman pemesanan online untuk pelanggan dengan berbagai nomor meja
          </p>
        </div>

        {/* Test Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testUrls.map(({ table, url }) => (
            <div key={table} className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Test Meja {table}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                URL: {url}
              </p>
              <div className="space-y-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-center"
                >
                  🍽️ Buka Halaman Meja {table}
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.origin + url)
                    alert('URL berhasil disalin!')
                  }}
                  className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  📋 Salin URL
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Features Info */}
                {/* Features Info */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Fitur Halaman Customer Order</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">✅ Yang Sudah Berfungsi:</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>Query parameter untuk nomor meja (?table=X)</li>
                <li>Display nomor meja di header</li>
                <li>Form input nama pelanggan</li>
                <li><strong>Pilihan bank untuk pembayaran (BCA, Mandiri, BRI, BNI, DANA, GoPay, OVO)</strong></li>
                <li>Tampilan daftar menu dari API</li>
                <li>Keranjang pesanan dengan add/remove</li>
                <li>Kalkulasi total harga</li>
                <li><strong>Generate QR code pembayaran sesuai bank</strong></li>
                <li><strong>Auto payment confirmation</strong></li>
                <li><strong>Success modal dengan QR code & bank info</strong></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">🔄 Workflow Cashless Otomatis:</h4>
              <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
                <li>Pelanggan scan QR code di meja</li>
                <li>Isi nama dan <strong>pilih bank pembayaran</strong></li>
                <li>Pilih menu dan submit pesanan</li>
                <li><strong>Sistem generate QR code bank</strong></li>
                <li><strong>Customer scan QR untuk bayar</strong></li>
                <li><strong>Pembayaran otomatis terkonfirmasi</strong></li>
                <li>Pesanan langsung diproses dapur</li>
                <li>Staff melihat status "Auto Paid"</li>
                <li>Makanan diantar ke meja</li>
              </ol>
            </div>
          </div>
        </div>

        {/* QR Generator Link */}
        <div className="bg-blue-50 p-6 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">🔗 Links Terkait:</h3>
          <div className="space-y-2">
            <a
              href="/admin/qr-generator"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              📱 QR Code Generator
            </a>
            <a
              href="/roles/waiter/pesanan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 ml-2"
            >
              👨‍💼 Halaman Waiter
            </a>
            <a
              href="/roles/koki/daftar-pesanan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 ml-2"
            >
              👨‍🍳 Halaman Koki
            </a>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-green-50 p-6 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">📋 Cara Testing Cashless:</h3>
          <ol className="list-decimal list-inside text-sm text-green-700 space-y-1">
            <li>Klik salah satu tombol "Buka Halaman Meja" di atas</li>
            <li>Isi nama pelanggan (contoh: "John Doe")</li>
            <li><strong>Pilih "Cashless" sebagai metode pembayaran</strong></li>
            <li>Pilih beberapa menu dengan menekan tombol "Tambah"</li>
            <li>Atur jumlah dengan tombol + dan -</li>
            <li>Klik "Pesan Sekarang (Cashless)" untuk submit</li>
            <li><strong>Lihat modal success dengan info cashless</strong></li>
            <li>Buka halaman waiter untuk melihat badge "💳 Cashless"</li>
            <li>Koki juga dapat melihat info payment method</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
