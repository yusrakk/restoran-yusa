"use client"
import React, { useState, useEffect } from 'react'
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function LaporanBahan() {
  const currentPage = '/roles/kepala-toko/lap-bahan'
  const [ingredients, setIngredients] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingIngredient, setEditingIngredient] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [formData, setFormData] = useState({
    name: '',
    stock: '',
    unit: 'kg',
    category: '',
    minimumStock: '',
    price: ''
  })

  // Fetch ingredients data
  const fetchIngredients = async () => {
    try {
      setLoading(true)
      console.log('Fetching ingredients from /api/ingredient')
      const response = await fetch('/api/ingredient', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      console.log('Response status:', response.status)
      console.log('Response ok:', response.ok)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Raw data from API:', data)
        setIngredients(data)
      } else {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
        alert('Error fetching ingredients: ' + errorText)
      }
    } catch (error) {
      console.error('Error fetching ingredients:', error)
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIngredients()
  }, [])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingIngredient ? `/api/ingredient/${editingIngredient.id}` : '/api/ingredient'
      const method = editingIngredient ? 'PUT' : 'POST'
      
      console.log('Submitting to:', url, 'Method:', method)
      console.log('Form data:', formData)
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      console.log('Submit response status:', response.status)
      
      if (response.ok) {
        const result = await response.json()
        console.log('Submit result:', result)
        await fetchIngredients()
        setShowModal(false)
        setEditingIngredient(null)
        setFormData({ name: '', stock: '', unit: 'kg', category: '', minimumStock: '', price: '' })
        alert(editingIngredient ? 'Ingredient updated successfully!' : 'Ingredient created successfully!')
      } else {
        const errorText = await response.text()
        console.error('Submit error:', errorText)
        alert('Error: ' + errorText)
      }
    } catch (error) {
      console.error('Error saving ingredient:', error)
      alert('Error: ' + error.message)
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus bahan ini?')) {
      try {
        console.log('Deleting ingredient ID:', id)
        const response = await fetch(`/api/ingredient/${id}`, {
          method: 'DELETE'
        })
        
        console.log('Delete response status:', response.status)
        
        if (response.ok) {
          await fetchIngredients()
          alert('Ingredient deleted successfully!')
        } else {
          const errorText = await response.text()
          console.error('Delete error:', errorText)
          alert('Error deleting ingredient: ' + errorText)
        }
      } catch (error) {
        console.error('Error deleting ingredient:', error)
        alert('Error: ' + error.message)
      }
    }
  }

  // Handle edit
  const handleEdit = (ingredient) => {
    setEditingIngredient(ingredient)
    setFormData({
      name: ingredient.name,
      stock: ingredient.stock.toString(),
      unit: ingredient.unit,
      category: ingredient.category || '',
      minimumStock: ingredient.minimumStock.toString(),
      price: ingredient.price.toString()
    })
    setShowModal(true)
  }

  // Get status based on stock
  const getStatus = (current, minimum) => {
    if (current <= 0) return { text: 'Habis', color: 'bg-red-100 text-red-800' }
    if (current <= minimum) return { text: 'Rendah', color: 'bg-yellow-100 text-yellow-800' }
    return { text: 'Aman', color: 'bg-green-100 text-green-800' }
  }

  // Filter ingredients
  const filteredIngredients = ingredients.filter(ingredient => {
    const matchesSearch = ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
    if (statusFilter === 'ALL') return matchesSearch
    
    const status = getStatus(ingredient.stock, ingredient.minimumStock)
    return matchesSearch && status.text === statusFilter
  })

  return (
    <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Laporan Bahan Baku</h2>
          <p className="text-gray-600">Pantau stok dan penggunaan bahan baku restoran.</p>
        </div>

        {/* Filter & Search */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input 
                type="text" 
                placeholder="Cari bahan..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2">
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="Aman">Aman</option>
                <option value="Rendah">Rendah</option>
                <option value="Habis">Habis</option>
              </select>
              <button 
                onClick={() => setShowModal(true)}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
              >
                + Tambah Bahan
              </button>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Daftar Bahan Baku</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Bahan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok Saat Ini</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok Minimum</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Harga Satuan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span className="ml-2">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredIngredients.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      {searchTerm || statusFilter !== 'ALL' ? 'Tidak ada bahan yang sesuai filter' : 'Tidak ada data bahan'}
                    </td>
                  </tr>
                ) : (
                  filteredIngredients.map((ingredient, index) => {
                    const status = getStatus(ingredient.stock, ingredient.minimumStock)
                    return (
                      <tr key={ingredient.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{ingredient.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{ingredient.category || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{ingredient.stock} {ingredient.unit}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{ingredient.minimumStock} {ingredient.unit}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${status.color}`}>
                            {status.text}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">Rp {ingredient.price.toLocaleString('id-ID')}/{ingredient.unit}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button 
                            onClick={() => handleEdit(ingredient)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(ingredient.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal untuk Create/Edit Ingredient */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {editingIngredient ? 'Edit Bahan' : 'Tambah Bahan Baru'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Bahan
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="Protein">Protein</option>
                    <option value="Karbohidrat">Karbohidrat</option>
                    <option value="Sayuran">Sayuran</option>
                    <option value="Bumbu">Bumbu</option>
                    <option value="Minyak">Minyak</option>
                    <option value="Pemanis">Pemanis</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stok Saat Ini
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Satuan
                    </label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({...formData, unit: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="kg">kg</option>
                      <option value="gram">gram</option>
                      <option value="L">L</option>
                      <option value="ml">ml</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stok Minimum
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.minimumStock}
                    onChange={(e) => setFormData({...formData, minimumStock: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Harga per Satuan (Rp)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingIngredient(null)
                      setFormData({ name: '', stock: '', unit: 'kg', category: '', minimumStock: '', price: '' })
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    {editingIngredient ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-blue-600 text-xl">📦</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{ingredients.length}</p>
                <p className="text-gray-600">Total Bahan</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <span className="text-green-600 text-xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">
                  {ingredients.filter(ing => ing.stock > ing.minimumStock).length}
                </p>
                <p className="text-gray-600">Stok Aman</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <span className="text-yellow-600 text-xl">⚠️</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">
                  {ingredients.filter(ing => ing.stock <= ing.minimumStock && ing.stock > 0).length}
                </p>
                <p className="text-gray-600">Stok Rendah</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-full">
                <span className="text-red-600 text-xl">❌</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">
                  {ingredients.filter(ing => ing.stock <= 0).length}
                </p>
                <p className="text-gray-600">Stok Habis</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
