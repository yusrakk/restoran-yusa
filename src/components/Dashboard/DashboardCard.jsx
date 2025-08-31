"use client"
import React from 'react'

const DashboardCard = ({ icon, value, label, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-500 text-white',
    green: 'bg-green-500 text-white',
    purple: 'bg-purple-500 text-white',
    orange: 'bg-orange-500 text-white',
    slate: 'bg-slate-600 text-white'
  }

  return (
    <div className={`${colorClasses[color]} p-6 rounded-lg shadow-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm opacity-90">{label}</div>
        </div>
        <div className="text-2xl opacity-80">{icon}</div>
      </div>
    </div>
  )
}

export default DashboardCard
