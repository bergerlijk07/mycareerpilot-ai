import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAppDispatch } from '../../../store'
import { logout } from '../../auth/authSlice'

const NAV_ITEMS = [
  { path: '/dashboard', icon: '📊', label: 'Dashboard', desc: 'Overview & stats' },
  { path: '/dashboard/jobs', icon: '💼', label: 'Jobs', desc: 'Matched positions' },
  { path: '/dashboard/resumes', icon: '📄', label: 'Resumes', desc: 'Your documents' },
  { path: '/dashboard/application-kit', icon: '✨', label: 'Application Kit', desc: 'AI-powered tools' },
  { path: '/dashboard/criteria', icon: '🎯', label: 'Criteria', desc: 'Search preferences' },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const dispatch = useAppDispatch()
  const handleLogout = () => dispatch(logout())
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-[68px]' : 'w-[260px]'} bg-white border-r border-gray-200 flex flex-col fixed h-full z-40 transition-all duration-300 shadow-sm`}>
        {/* Logo & Toggle */}
        <div className={`h-16 flex items-center border-b border-gray-100 ${collapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
          {!collapsed && (
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">C</span>
              </div>
              <span className="text-base font-bold text-gray-900">MyCareerPilot</span>
            </Link>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">C</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className={`text-gray-400 hover:text-gray-600 transition ${collapsed ? 'hidden' : ''}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {collapsed && (
            <button onClick={() => setCollapsed(false)} className="w-full flex justify-center p-2 mb-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
            </button>
          )}
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.path || (item.path !== '/dashboard' && pathname.startsWith(item.path))
            return (
              <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={collapsed ? item.label : undefined}>
                <span className={`text-lg flex-shrink-0 ${collapsed ? 'mx-auto' : ''}`}>{item.icon}</span>
                {!collapsed && (
                  <div className="min-w-0">
                    <p className={`text-sm truncate ${active ? 'font-semibold' : 'font-medium'}`}>{item.label}</p>
                    <p className={`text-[11px] truncate ${active ? 'text-indigo-500' : 'text-gray-400'}`}>{item.desc}</p>
                  </div>
                )}
                {!collapsed && active && (
                  <div className="ml-auto w-1.5 h-1.5 bg-indigo-600 rounded-full flex-shrink-0"></div>
                )}
              </Link>
            )
          })}
        </nav>

        {/* User section */}
        <div className={`border-t border-gray-100 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
          {!collapsed ? (
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              <span className="text-sm font-medium">Sign Out</span>
            </button>
          ) : (
            <button onClick={handleLogout} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition" title="Sign Out">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-[68px]' : 'ml-[260px]'}`}>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
