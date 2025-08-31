"use client"
import { useState, useEffect } from "react"
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function KokiRecipeListPage() {
  const currentPage = "/roles/koki/resep"
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  // Ambil daftar resep dari API
  useEffect(() => {
    fetchRecipes()
  }, [])

  const fetchRecipes = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/recipe")
      if (res.ok) {
        const data = await res.json()
        setRecipes(data)
      }
    } catch (err) {
      console.error("Gagal mengambil data resep:", err)
      alert("Gagal mengambil data resep")
    } finally {
      setLoading(false)
    }
  }

  // Filter resep berdasarkan pencarian
  const filteredRecipes = recipes.filter(recipe =>
    recipe.menu?.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Hitung total bahan yang dibutuhkan
  const getTotalIngredients = (recipeIngredients) => {
    return recipeIngredients?.length || 0
  }

  // Format harga total bahan (estimasi)
  const calculateEstimatedCost = (recipeIngredients) => {
    if (!recipeIngredients) return 0
    return recipeIngredients.reduce((total, item) => {
      const cost = (item.ingredient?.price || 0) * item.quantity
      return total + cost
    }, 0)
  }

  return (
    <RoleLayout role="KOKI" currentPage={currentPage}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Daftar Resep - Dapur</h2>
          <p className="text-gray-600">
            Lihat resep untuk setiap menu dan bahan yang dibutuhkan
          </p>
        </div>

        {/* Search Filter */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="max-w-md">
            <label className="block text-sm font-medium mb-2">Cari Resep</label>
            <input
              type="text"
              placeholder="Masukkan nama menu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <div className="text-blue-800 font-semibold">Total Resep</div>
            <div className="text-2xl font-bold text-blue-600">{recipes.length}</div>
            <div className="text-sm text-blue-600">menu tersedia</div>
          </div>
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
            <div className="text-green-800 font-semibold">Hasil Pencarian</div>
            <div className="text-2xl font-bold text-green-600">{filteredRecipes.length}</div>
            <div className="text-sm text-green-600">resep ditemukan</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
            <div className="text-purple-800 font-semibold">Rata-rata Bahan</div>
            <div className="text-2xl font-bold text-purple-600">
              {recipes.length > 0 ? Math.round(recipes.reduce((sum, recipe) => sum + getTotalIngredients(recipe.recipeIngredients), 0) / recipes.length) : 0}
            </div>
            <div className="text-sm text-purple-600">bahan per resep</div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-500">Memuat data resep...</div>
          </div>
        )}

        {/* Recipes List */}
        {!loading && (
          <div className="space-y-6">
            {filteredRecipes.length === 0 ? (
              <div className="bg-white p-8 rounded-lg shadow-sm text-center">
                <div className="text-gray-500 mb-2">
                  {recipes.length === 0 ? "Belum ada resep tersedia" : "Tidak ada resep yang sesuai pencarian"}
                </div>
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm("")}
                    className="text-blue-500 hover:text-blue-700 text-sm"
                  >
                    Hapus filter pencarian
                  </button>
                )}
              </div>
            ) : (
              filteredRecipes.map((recipe) => (
                <div key={recipe.id} className="bg-white rounded-lg shadow-sm border">
                  {/* Recipe Header */}
                  <div className="p-6 border-b bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {recipe.menu?.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2">
                          {recipe.menu?.description || "Tidak ada deskripsi"}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>🧾 Resep #{recipe.id}</span>
                          <span>📅 {new Date(recipe.createdAt).toLocaleDateString("id-ID")}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          Rp {recipe.menu?.price?.toLocaleString("id-ID") || "0"}
                        </div>
                        <div className="text-xs text-gray-500">Harga Jual</div>
                      </div>
                    </div>
                  </div>

                  {/* Recipe Ingredients */}
                  <div className="p-6">
                    <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                      🥘 Bahan-bahan ({getTotalIngredients(recipe.recipeIngredients)})
                    </h4>
                    
                    {recipe.recipeIngredients && recipe.recipeIngredients.length > 0 ? (
                      <div className="space-y-3">
                        {recipe.recipeIngredients.map((item, index) => (
                          <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-b-0">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium">
                                {index + 1}
                              </div>
                              <div>
                                <div className="font-medium text-gray-800">
                                  {item.ingredient?.name || "Bahan tidak diketahui"}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {item.ingredient?.category && (
                                    <span className="px-2 py-1 bg-gray-100 rounded-full text-xs mr-2">
                                      {item.ingredient.category}
                                    </span>
                                  )}
                                  Stok tersedia: {item.ingredient?.stock || 0} {item.ingredient?.unit}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-blue-600">
                                {item.quantity} {item.ingredient?.unit}
                              </div>
                              <div className="text-sm text-gray-500">
                                ~Rp {((item.ingredient?.price || 0) * item.quantity).toLocaleString("id-ID")}
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {/* Recipe Summary */}
                        <div className="mt-4 pt-4 border-t bg-gray-50 rounded-lg p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-semibold text-gray-800">Estimasi Biaya Bahan:</div>
                              <div className="text-sm text-gray-600">Total dari semua bahan yang dibutuhkan</div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-orange-600">
                                Rp {calculateEstimatedCost(recipe.recipeIngredients).toLocaleString("id-ID")}
                              </div>
                              <div className="text-sm text-gray-500">
                                Margin: Rp {((recipe.menu?.price || 0) - calculateEstimatedCost(recipe.recipeIngredients)).toLocaleString("id-ID")}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <div className="text-4xl mb-2">📝</div>
                        <div>Belum ada bahan untuk resep ini</div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Refresh Button */}
        <div className="text-center pt-4">
          <button 
            onClick={fetchRecipes}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
            disabled={loading}
          >
            {loading ? 'Memuat...' : 'Refresh Data Resep'}
          </button>
        </div>
      </div>
    </RoleLayout>
  )
}
