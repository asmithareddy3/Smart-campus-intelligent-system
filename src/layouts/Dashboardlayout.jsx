import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'
import Sidebar from '../components/common/Sidebar'
import '../../src/styles/dashboard.css'

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Header onToggleSidebar={() => setCollapsed(c => !c)} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar collapsed={collapsed} />
        <main style={{
          flex: 1, overflowY: 'auto',
          padding: '2rem',
          minWidth: 0,
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}