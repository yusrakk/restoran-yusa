"use client"
import React, { useState, useEffect } from 'react'
import RoleLayout from '../../../../components/Layout/RoleLayout'

export default function LaporanKaryawan() {
  const currentPage = '/roles/kepala-toko/lap-karyawan'
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'WAITER'
  })
  const [filterRole, setFilterRole] = useState('ALL')

  // Fetch employees data
  const fetchEmployees = async () => {
    try {
      setLoading(true)
      console.log('Fetching employees from /api/users')
      const response = await fetch('/api/users', {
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
        const filteredData = data.filter(user => user.role !== 'KEPALA_TOKO')
        console.log('Filtered employees:', filteredData)
        setEmployees(filteredData)
      } else {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
      }
    } catch (error) {
      console.error('Error fetching employees:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingEmployee ? `/api/users/${editingEmployee.id}` : '/api/users'
      const method = editingEmployee ? 'PUT' : 'POST'
      
      console.log(`Making ${method} request to ${url}`)
      console.log('Form data:', formData)
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      console.log(`${method} Response status:`, response.status)
      
      if (response.ok) {
        const result = await response.json()
        console.log(`${method} successful:`, result)
        await fetchEmployees()
        setShowModal(false)
        setEditingEmployee(null)
        setFormData({ name: '', email: '', password: '', role: 'WAITER' })
      } else {
        const errorText = await response.text()
        console.error(`${method} Error:`, response.status, errorText)
        alert(`Error: ${errorText}`)
      }
    } catch (error) {
      console.error('Error saving employee:', error)
      alert(`Error: ${error.message}`)
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus karyawan ini?')) {
      try {
        console.log(`Making DELETE request to /api/users/${id}`)
        const response = await fetch(`/api/users/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        })
        
        console.log('DELETE Response status:', response.status)
        
        if (response.ok) {
          const result = await response.json()
          console.log('DELETE successful:', result)
          await fetchEmployees()
        } else {
          const errorText = await response.text()
          console.error('DELETE Error:', response.status, errorText)
          alert(`Error: ${errorText}`)
        }
      } catch (error) {
        console.error('Error deleting employee:', error)
        alert(`Error: ${error.message}`)
      }
    }
  }

  // Handle edit
  const handleEdit = (employee) => {
    setEditingEmployee(employee)
    setFormData({
      name: employee.name,
      email: employee.email,
      password: '',
      role: employee.role
    })
    setShowModal(true)
  }

  // Filter employees by role
  const filteredEmployees = filterRole === 'ALL' 
    ? employees 
    : employees.filter(emp => emp.role === filterRole)

  // Calculate statistics
  const totalEmployees = employees.length
  const todayPresent = Math.floor(totalEmployees * 0.9) // Mock data
  const lateworkers = Math.floor(totalEmployees * 0.1) // Mock data
  const absent = totalEmployees - todayPresent

  return (
    <RoleLayout role="KEPALA_TOKO" currentPage={currentPage}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Laporan Karyawan</h2>
          <p className="text-gray-600">Pantau performa dan aktivitas karyawan restoran.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-blue-600 text-xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{totalEmployees}</p>
                <p className="text-gray-600">Total Karyawan</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <span className="text-green-600 text-xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{todayPresent}</p>
                <p className="text-gray-600">Hadir Hari Ini</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <span className="text-yellow-600 text-xl">⏰</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{lateworkers}</p>
                <p className="text-gray-600">Terlambat</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-full">
                <span className="text-red-600 text-xl">❌</span>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{absent}</p>
                <p className="text-gray-600">Tidak Hadir</p>
              </div>
            </div>
          </div>
        </div>

        {/* Employee Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Daftar Karyawan</h3>
              <div className="flex gap-2">
                <select 
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="ALL">Semua Role</option>
                  <option value="KASIR">KASIR</option>
                  <option value="KOKI">KOKI</option>
                  <option value="WAITER">WAITER</option>
                </select>
                <button 
                  onClick={() => setShowModal(true)}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600"
                >
                  + Tambah Karyawan
                </button>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Karyawan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Dibuat</th>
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
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      Tidak ada data karyawan
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((employee, index) => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-lg">
                              {employee.role === 'KASIR' ? '💰' : 
                               employee.role === 'KOKI' ? '👨‍🍳' : '🙋‍♂️'}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                            <div className="text-sm text-gray-500">ID: {employee.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          employee.role === 'KASIR' ? 'bg-blue-100 text-blue-800' :
                          employee.role === 'KOKI' ? 'bg-orange-100 text-orange-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {employee.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(employee.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => handleEdit(employee)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(employee.id)}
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

        {/* Modal untuk Create/Edit Karyawan */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {editingEmployee ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama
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
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password {editingEmployee && '(kosongkan jika tidak ingin mengubah)'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={!editingEmployee}
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="WAITER">WAITER</option>
                    <option value="KASIR">KASIR</option>
                    <option value="KOKI">KOKI</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingEmployee(null)
                      setFormData({ name: '', email: '', password: '', role: 'WAITER' })
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    {editingEmployee ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Role Karyawan</h3>
            <div className="space-y-3">
              {['KASIR', 'WAITER', 'KOKI'].map((role) => {
                const count = employees.filter(emp => emp.role === role).length
                const percentage = totalEmployees > 0 ? (count / totalEmployees) * 100 : 0
                return (
                  <div key={role} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 w-16">{role}</span>
                    <div className="flex-1 mx-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            role === 'KASIR' ? 'bg-blue-600' :
                            role === 'WAITER' ? 'bg-green-600' : 'bg-orange-600'
                          }`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-600 w-16 text-right">{count} orang</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Karyawan Terbaru</h3>
            <div className="space-y-4">
              {employees
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 4)
                .map((employee, index) => (
                  <div key={employee.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <span>
                          {employee.role === 'KASIR' ? '💰' : 
                           employee.role === 'KOKI' ? '👨‍🍳' : '🙋‍♂️'}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{employee.name}</div>
                        <div className="text-sm text-gray-600">{employee.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">
                        {new Date(employee.createdAt).toLocaleDateString('id-ID')}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </RoleLayout>
  )
}
