"use client"
import { useState } from "react"

export default function QRCodeDemoPage() {
  const [selectedTable, setSelectedTable] = useState(1)
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
  
  // Generate QR code URL (untuk demo, kita bisa gunakan service QR generator online)
  const generateQRCodeUrl = (tableNumber) => {
    const customerUrl = `${baseUrl}/customer/order?table=${tableNumber}`
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(customerUrl)}`
  }

  const generateCustomerUrl = (tableNumber) => {
    return `${baseUrl}/customer/order?table=${tableNumber}`
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Generator QR Code Meja</h1>
          <p className="text-gray-600">
            Generate QR Code untuk setiap meja agar pelanggan dapat memesan secara online
          </p>
        </div>

        {/* Table Selector */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Pilih Nomor Meja</h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {Array.from({ length: 20 }, (_, i) => i + 1).map((tableNum) => (
              <button
                key={tableNum}
                onClick={() => setSelectedTable(tableNum)}
                className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                  selectedTable === tableNum
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                Meja {tableNum}
              </button>
            ))}
          </div>
        </div>

        {/* QR Code Display */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* QR Code */}
          <div className="bg-white p-6 rounded-lg shadow-sm text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              QR Code Meja {selectedTable}
            </h3>
            <div className="flex justify-center mb-4">
              <img
                src={generateQRCodeUrl(selectedTable)}
                alt={`QR Code Meja ${selectedTable}`}
                className="border-2 border-gray-200 rounded-lg"
              />
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Scan QR code ini untuk memesan langsung dari meja {selectedTable}
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  const link = document.createElement('a')
                  link.href = generateQRCodeUrl(selectedTable)
                  link.download = `qr-code-meja-${selectedTable}.png`
                  link.click()
                }}
                className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                📥 Download QR Code
              </button>
              <button
                onClick={() => window.print()}
                className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                🖨️ Print QR Code
              </button>
            </div>
          </div>

          {/* Preview & Info */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Informasi & Preview
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">URL Pelanggan:</label>
                <div className="mt-1 p-2 bg-gray-50 rounded border text-sm break-all">
                  {generateCustomerUrl(selectedTable)}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generateCustomerUrl(selectedTable))
                    alert('URL berhasil disalin!')
                  }}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                >
                  📋 Salin URL
                </button>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Preview Halaman:</label>
                <a
                  href={generateCustomerUrl(selectedTable)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                >
                  👁️ Lihat Halaman Pelanggan
                </a>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Cara Penggunaan:</h4>
                <ol className="list-decimal list-inside text-sm text-blue-700 space-y-1">
                  <li>Download atau print QR code untuk meja yang dipilih</li>
                  <li>Tempelkan QR code di setiap meja</li>
                  <li>Pelanggan scan QR code dengan smartphone</li>
                  <li>Pelanggan dapat langsung memesan dari halaman yang terbuka</li>
                  <li>Pesanan akan masuk ke sistem seperti biasa</li>
                </ol>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Keuntungan:</h4>
                <ul className="list-disc list-inside text-sm text-green-700 space-y-1">
                  <li>Mengurangi kontak fisik dengan menu</li>
                  <li>Pelanggan dapat memesan tanpa menunggu waiter</li>
                  <li>Otomatis teridentifikasi nomor meja</li>
                  <li>Integrasi langsung dengan sistem kitchen</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bulk Download */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Download Semua QR Code</h3>
          <p className="text-gray-600 mb-4">
            Download QR code untuk semua meja sekaligus (Meja 1-20)
          </p>
          <button
            onClick={async () => {
              for (let i = 1; i <= 20; i++) {
                const link = document.createElement('a')
                link.href = generateQRCodeUrl(i)
                link.download = `qr-code-meja-${i}.png`
                link.click()
                // Delay sedikit agar tidak terlalu banyak request sekaligus
                await new Promise(resolve => setTimeout(resolve, 500))
              }
            }}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium"
          >
            📦 Download Semua QR Code (1-20)
          </button>
        </div>
      </div>
    </div>
  )
}
