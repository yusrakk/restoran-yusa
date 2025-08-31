"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function KokiIngredientListPage() {
  const currentPage = "/roles/koki/daftar-bahan"
  const [ingredients, setIngredients] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editingIngredient, setEditingIngredient] = useState(null)
  const [formData, setFormData] = useState({
    name: "",
    stock: "",
    unit: "",
    category: "",
    minimumStock: "",
    price: ""
  })

  // Ambil daftar bahan dari API
  useEffect(() => {
    fetchIngredients()
  }, [])

  const fetchIngredients = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/ingredient")
      if (res.ok) {
        const data = await res.json()
        setIngredients(data)
      }
    } catch (err) {
      console.error("Gagal mengambil data bahan:", err)
      alert("Gagal mengambil data bahan")
    } finally {
      setLoading(false)
    }
  }

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Check if ingredient name already exists
  const isNameDuplicate = (name) => {
    if (!name.trim()) return false
    return ingredients.some(ingredient => 
      ingredient.name.toLowerCase() === name.trim().toLowerCase() && 
      (!editingIngredient || ingredient.id !== editingIngredient.id)
    )
  }

  // Open modal for adding new ingredient
  const handleAddNew = () => {
    setEditingIngredient(null)
    setFormData({
      name: "",
      stock: "",
      unit: "",
      category: "",
      minimumStock: "",
      price: ""
    })
    setShowModal(true)
  }

  // Open modal for editing ingredient
  const handleEdit = (ingredient) => {
    setEditingIngredient(ingredient)
    setFormData({
      name: ingredient.name,
      stock: ingredient.stock.toString(),
      unit: ingredient.unit,
      category: ingredient.category || "",
      minimumStock: ingredient.minimumStock.toString(),
      price: ingredient.price.toString()
    })
    setShowModal(true)
  }

  // Save ingredient (add or update)
  const handleSave = async (e) => {
    e.preventDefault()
    
    // Validasi nama bahan tidak boleh kosong dan minimal 2 karakter
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      alert("Nama bahan harus diisi minimal 2 karakter!")
      return
    }

    // Validasi duplikasi nama di frontend (optional, sebagai pre-validation)
    const existingIngredient = ingredients.find(ingredient => 
      ingredient.name.toLowerCase() === formData.name.trim().toLowerCase() && 
      (!editingIngredient || ingredient.id !== editingIngredient.id)
    )

    if (existingIngredient) {
      alert(`Bahan dengan nama "${formData.name}" sudah ada. Silakan gunakan nama lain.`)
      return
    }

    setLoading(true)

    try {
      const url = editingIngredient ? `/api/ingredient/${editingIngredient.id}` : "/api/ingredient"
      const method = editingIngredient ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          stock: parseFloat(formData.stock),
          unit: formData.unit,
          category: formData.category,
          minimumStock: parseFloat(formData.minimumStock),
          price: parseFloat(formData.price)
        })
      })

      if (res.ok) {
        setShowModal(false)
        await fetchIngredients()
        alert(editingIngredient ? "Bahan berhasil diupdate!" : "Bahan berhasil ditambahkan!")
      } else {
        const errorData = await res.json()
        alert(errorData.error || 'Gagal menyimpan bahan')
      }
    } catch (err) {
      console.error("Error saving ingredient:", err)
      alert("Error: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Delete ingredient
  const handleDelete = async (ingredient) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus bahan "${ingredient.name}"?`)) {
      return
    }

    try {
      const res = await fetch(`/api/ingredient/${ingredient.id}`, {
        method: "DELETE"
      })

      if (res.ok) {
        await fetchIngredients()
        alert("Bahan berhasil dihapus!")
      } else {
        alert("Gagal menghapus bahan")
      }
    } catch (err) {
      console.error("Error deleting ingredient:", err)
      alert("Error: " + err.message)
    }
  }

  // Filter bahan berdasarkan pencarian dan kategori
  const filteredIngredients = ingredients.filter(ingredient => {
    const matchesSearch = ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "" || ingredient.category === filterCategory
    return matchesSearch && matchesCategory
  })

  // Get unique categories
  const categories = [...new Set(ingredients.map(ingredient => ingredient.category).filter(Boolean))]

  // Get stock status
  const getStockStatus = (ingredient) => {
    if (ingredient.stock <= ingredient.minimumStock) {
      return { status: 'low', color: 'text-red-600 bg-red-50', label: 'Stok Habis' }
    } else if (ingredient.stock <= ingredient.minimumStock * 2) {
      return { status: 'warning', color: 'text-yellow-600 bg-yellow-50', label: 'Stok Menipis' }
    } else {
      return { status: 'good', color: 'text-green-600 bg-green-50', label: 'Stok Aman' }
    }
  }

  // Group ingredients by stock status
  const groupedIngredients = {
    low: filteredIngredients.filter(ingredient => getStockStatus(ingredient).status === 'low'),
    warning: filteredIngredients.filter(ingredient => getStockStatus(ingredient).status === 'warning'),
    good: filteredIngredients.filter(ingredient => getStockStatus(ingredient).status === 'good')
  }

  return (
    <RoleLayout role="KOKI" currentPage={currentPage}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Daftar Bahan - Dapur</h2>
              <p className="text-gray-600">
                Pantau ketersediaan bahan untuk memasak
              </p>
            </div>
            <button 
              onClick={handleAddNew}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
            >
              + Tambah Bahan
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium mb-2">Cari Bahan</label>
              <input
                type="text"
                placeholder="Masukkan nama bahan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Filter Kategori</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="">Semua Kategori</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stock Status Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <div className="text-red-800 font-semibold">Stok Habis</div>
            <div className="text-2xl font-bold text-red-600">{groupedIngredients.low.length}</div>
            <div className="text-sm text-red-600">bahan perlu restok</div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <div className="text-yellow-800 font-semibold">Stok Menipis</div>
            <div className="text-2xl font-bold text-yellow-600">{groupedIngredients.warning.length}</div>
            <div className="text-sm text-yellow-600">bahan perlu perhatian</div>
          </div>
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
            <div className="text-green-800 font-semibold">Stok Aman</div>
            <div className="text-2xl font-bold text-green-600">{groupedIngredients.good.length}</div>
            <div className="text-sm text-green-600">bahan tersedia</div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-500">Memuat data bahan...</div>
          </div>
        )}

        {/* Ingredients List */}
        {!loading && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold">
                Daftar Bahan ({filteredIngredients.length})
              </h3>
            </div>
            
            {filteredIngredients.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                {ingredients.length === 0 ? "Belum ada data bahan" : "Tidak ada bahan yang sesuai filter"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nama Bahan
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kategori
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stok
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Unit
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Min. Stok
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Harga/Unit
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredIngredients.map((ingredient) => {
                      const stockStatus = getStockStatus(ingredient)
                      return (
                        <tr key={ingredient.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-medium text-gray-900">{ingredient.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                              {ingredient.category || 'Tidak ada kategori'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`font-semibold ${stockStatus.status === 'low' ? 'text-red-600' : 
                              stockStatus.status === 'warning' ? 'text-yellow-600' : 'text-green-600'}`}>
                              {ingredient.stock}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                            {ingredient.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                            {ingredient.minimumStock}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                            Rp {ingredient.price?.toLocaleString("id-ID") || '0'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${stockStatus.color}`}>
                              {stockStatus.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEdit(ingredient)}
                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(ingredient)}
                                className="text-red-600 hover:text-red-900 text-sm font-medium"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Refresh Button */}
        <div className="text-center pt-4">
          <button 
            onClick={fetchIngredients}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
            disabled={loading}
          >
            {loading ? 'Memuat...' : 'Refresh Data Bahan'}
          </button>
        </div>

        {/* Modal Form */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold mb-4">
                {editingIngredient ? 'Edit Bahan' : 'Tambah Bahan Baru'}
              </h3>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Bahan</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                      isNameDuplicate(formData.name) 
                        ? 'border-red-500 focus:border-red-500' 
                        : 'border-gray-300 focus:border-blue-500'
                    }`}
                    required
                  />
                  {isNameDuplicate(formData.name) && (
                    <p className="text-red-500 text-xs mt-1">
                      Nama bahan "{formData.name}" sudah ada
                    </p>
                  )}
                  {formData.name.trim() && formData.name.trim().length < 2 && (
                    <p className="text-red-500 text-xs mt-1">
                      Nama bahan minimal 2 karakter
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Stok</label>
                    <input
                      type="number"
                      step="0.01"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Unit</label>
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                      required
                    >
                      <option value="">Pilih Unit</option>
                      <option value="kg">Kg</option>
                      <option value="gram">Gram</option>
                      <option value="liter">Liter</option>
                      <option value="ml">ML</option>
                      <option value="pcs">Pcs</option>
                      <option value="pack">Pack</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Kategori</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="Protein">Protein</option>
                    <option value="Sayuran">Sayuran</option>
                    <option value="Karbohidrat">Karbohidrat</option>
                    <option value="Bumbu">Bumbu</option>
                    <option value="Minuman">Minuman</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Min. Stok</label>
                    <input
                      type="number"
                      step="0.01"
                      name="minimumStock"
                      value={formData.minimumStock}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Harga/Unit</label>
                    <input
                      type="number"
                      step="0.01"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading || isNameDuplicate(formData.name) || formData.name.trim().length < 2}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Menyimpan...' : (editingIngredient ? 'Update' : 'Simpan')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </RoleLayout>
  )
}
