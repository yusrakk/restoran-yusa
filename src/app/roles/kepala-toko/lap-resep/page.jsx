"use client"
import React, { useState, useEffect } from 'react'
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function LaporanResep() {
  const currentPage = '/roles/kepala-toko/lap-resep'
  const [recipes, setRecipes] = useState([])
  const [ingredients, setIngredients] = useState([])
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState(null)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    menuId: '',
    ingredients: []
  })
  const [newIngredient, setNewIngredient] = useState({
    ingredientId: '',
    quantity: ''
  })

  // Fetch recipes data
  const fetchRecipes = async () => {
    try {
      setLoading(true)
      console.log('Fetching recipes from /api/recipe')
      const response = await fetch('/api/recipe', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Recipes data:', data)
        setRecipes(data)
      } else {
        console.error('API Error:', response.status)
      }
    } catch (error) {
      console.error('Error fetching recipes:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch ingredients data
  const fetchIngredients = async () => {
    try {
      const response = await fetch('/api/ingredient')
      if (response.ok) {
        const data = await response.json()
        setIngredients(data)
      }
    } catch (error) {
      console.error('Error fetching ingredients:', error)
    }
  }

  // Fetch menus data
  const fetchMenus = async () => {
    try {
      const response = await fetch('/api/menu')
      if (response.ok) {
        const data = await response.json()
        setMenus(data)
      }
    } catch (error) {
      console.error('Error fetching menus:', error)
    }
  }

  useEffect(() => {
    fetchRecipes()
    fetchIngredients()
    fetchMenus()
  }, [])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingRecipe ? `/api/recipe/${editingRecipe.id}` : '/api/recipe'
      const method = editingRecipe ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          menuId: parseInt(formData.menuId),
          ingredients: formData.ingredients.map(ing => ({
            ingredientId: parseInt(ing.ingredientId),
            quantity: parseFloat(ing.quantity)
          }))
        })
      })

      if (response.ok) {
        await fetchRecipes()
        setShowModal(false)
        setEditingRecipe(null)
        setFormData({ menuId: '', ingredients: [] })
        alert(editingRecipe ? 'Resep berhasil diupdate!' : 'Resep berhasil ditambahkan!')
      } else {
        const errorText = await response.text()
        alert(`Error: ${errorText}`)
      }
    } catch (error) {
      console.error('Error saving recipe:', error)
      alert(`Error: ${error.message}`)
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus resep ini?')) {
      try {
        const response = await fetch(`/api/recipe/${id}`, {
          method: 'DELETE',
        })
        
        if (response.ok) {
          await fetchRecipes()
          alert('Resep berhasil dihapus!')
        } else {
          alert('Error deleting recipe')
        }
      } catch (error) {
        console.error('Error deleting recipe:', error)
        alert(`Error: ${error.message}`)
      }
    }
  }

  // Handle edit
  const handleEdit = (recipe) => {
    setEditingRecipe(recipe)
    setFormData({
      menuId: recipe.menuId?.toString() || '',
      ingredients: recipe.recipeIngredients?.map(ri => ({
        ingredientId: ri.ingredientId.toString(),
        quantity: ri.quantity.toString()
      })) || []
    })
    setShowModal(true)
  }

  // Handle view detail
  const handleViewDetail = (recipe) => {
    setSelectedRecipe(recipe)
    setShowDetailModal(true)
  }

  // Add ingredient to form
  const addIngredientToForm = () => {
    if (newIngredient.ingredientId && newIngredient.quantity) {
      setFormData({
        ...formData,
        ingredients: [...formData.ingredients, { ...newIngredient }]
      })
      setNewIngredient({ ingredientId: '', quantity: '' })
    }
  }

  // Remove ingredient from form
  const removeIngredientFromForm = (index) => {
    const updatedIngredients = formData.ingredients.filter((_, i) => i !== index)
    setFormData({ ...formData, ingredients: updatedIngredients })
  }

  // Filter recipes
  const filteredRecipes = recipes.filter(recipe => {
    const menuName = recipe.menu?.name || ''
    return menuName.toLowerCase().includes(searchTerm.toLowerCase())
  })

  // Calculate statistics
  const totalRecipes = recipes.length
  const avgIngredientsPerRecipe = recipes.length > 0 ? 
    recipes.reduce((sum, recipe) => sum + (recipe.recipeIngredients?.length || 0), 0) / recipes.length : 0
  const totalIngredients = ingredients.length
  const recipesWithMostIngredients = recipes.reduce((max, recipe) => 
    (recipe.recipeIngredients?.length || 0) > (max.recipeIngredients?.length || 0) ? recipe : max, 
    { recipeIngredients: [] }
  )

  const getIngredientName = (ingredientId) => {
    const ingredient = ingredients.find(ing => ing.id === ingredientId)
    return ingredient ? ingredient.name : 'Unknown'
  }

  const getMenuName = (menuId) => {
    const menu = menus.find(m => m.id === menuId)
    return menu ? menu.name : `Menu ${menuId}`
  }

  return (
    <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Laporan Resep</h2>
          <p className="text-gray-600">Kelola resep menu dan komposisi bahan-bahan.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-blue-600 text-xl">📝</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{totalRecipes}</p>
                <p className="text-gray-600">Total Resep</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <span className="text-green-600 text-xl">🥘</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{totalIngredients}</p>
                <p className="text-gray-600">Total Bahan</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <span className="text-yellow-600 text-xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{avgIngredientsPerRecipe.toFixed(1)}</p>
                <p className="text-gray-600">Rata-rata Bahan/Resep</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <span className="text-purple-600 text-xl">⭐</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{recipesWithMostIngredients.recipeIngredients?.length || 0}</p>
                <p className="text-gray-600">Resep Terkompleks</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Daftar Resep</h3>
              <button 
                onClick={() => setShowModal(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600"
              >
                + Tambah Resep
              </button>
            </div>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Cari resep..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resep</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Menu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah Bahan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span className="ml-2">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredRecipes.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      Tidak ada data resep
                    </td>
                  </tr>
                ) : (
                  filteredRecipes.map((recipe) => (
                    <tr key={recipe.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">👨‍🍳</span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">Resep #{recipe.id}</div>
                            <div className="text-sm text-gray-500">ID: {recipe.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {recipe.menu?.name || getMenuName(recipe.menuId)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          {recipe.recipeIngredients?.length || 0} bahan
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          (recipe.recipeIngredients?.length || 0) > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {(recipe.recipeIngredients?.length || 0) > 0 ? 'Lengkap' : 'Kosong'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => handleViewDetail(recipe)}
                          className="text-green-600 hover:text-green-900 mr-3"
                        >
                          Detail
                        </button>
                        <button 
                          onClick={() => handleEdit(recipe)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(recipe.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal untuk Create/Edit Recipe */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">
                {editingRecipe ? 'Edit Resep' : 'Tambah Resep Baru'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Menu
                  </label>
                  <select
                    value={formData.menuId}
                    onChange={(e) => setFormData({...formData, menuId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Pilih Menu</option>
                    {menus.map(menu => (
                      <option key={menu.id} value={menu.id}>
                        {menu.name} - {new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          minimumFractionDigits: 0
                        }).format(menu.price)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bahan-bahan
                  </label>
                  
                  {/* Add new ingredient */}
                  <div className="flex gap-2 mb-3">
                    <select
                      value={newIngredient.ingredientId}
                      onChange={(e) => setNewIngredient({...newIngredient, ingredientId: e.target.value})}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="">Pilih Bahan</option>
                      {ingredients.map(ingredient => (
                        <option key={ingredient.id} value={ingredient.id}>
                          {ingredient.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Jumlah"
                      value={newIngredient.quantity}
                      onChange={(e) => setNewIngredient({...newIngredient, quantity: e.target.value})}
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      step="0.1"
                    />
                    <button
                      type="button"
                      onClick={addIngredientToForm}
                      className="px-3 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600"
                    >
                      Tambah
                    </button>
                  </div>

                  {/* List of added ingredients */}
                  <div className="space-y-2">
                    {formData.ingredients.map((ingredient, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <span className="text-sm">
                          {getIngredientName(parseInt(ingredient.ingredientId))} - {ingredient.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeIngredientFromForm(index)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingRecipe(null)
                      setFormData({ menuId: '', ingredients: [] })
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    {editingRecipe ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal untuk Detail Recipe */}
        {showDetailModal && selectedRecipe && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">
                Detail Resep #{selectedRecipe.id}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Menu</label>
                  <p className="text-gray-900">{selectedRecipe.menu?.name || getMenuName(selectedRecipe.menuId)}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bahan-bahan</label>
                  <div className="space-y-2">
                    {selectedRecipe.recipeIngredients?.length > 0 ? (
                      selectedRecipe.recipeIngredients.map((ri, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <span className="font-medium">{getIngredientName(ri.ingredientId)}</span>
                          <span className="text-gray-600">{ri.quantity} unit</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">Belum ada bahan yang ditambahkan</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recipe Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Analisis Resep</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium text-gray-700">Total Resep:</span>
                <span className="text-blue-600 font-semibold">{totalRecipes}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-gray-700">Resep Lengkap:</span>
                <span className="text-green-600 font-semibold">
                  {recipes.filter(r => (r.recipeIngredients?.length || 0) > 0).length}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium text-gray-700">Resep Kosong:</span>
                <span className="text-yellow-600 font-semibold">
                  {recipes.filter(r => (r.recipeIngredients?.length || 0) === 0).length}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Bahan Paling Sering Digunakan</h3>
            <div className="space-y-3">
              {ingredients.slice(0, 5).map((ingredient, index) => (
                <div key={ingredient.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-semibold">#{index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-900">{ingredient.name}</span>
                  </div>
                  <span className="text-sm text-gray-600">{ingredient.stock} stock</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
