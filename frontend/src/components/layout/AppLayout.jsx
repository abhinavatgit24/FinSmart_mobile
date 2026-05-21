import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, ArrowLeftRight, LogOut,
  Menu, X, TrendingUp, User, Wallet, Target,
  HeartPulse, BarChart2, Upload, MoreHorizontal
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { NotificationBell } from '../ui/NotificationBell'

// Primary nav — shown in bottom bar on mobile (max 4) + all in sidebar on desktop
const PRIMARY_NAV = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Home'         },
  { to: '/transactions', icon: ArrowLeftRight,   label: 'Transactions' },
  { to: '/budgets',      icon: Wallet,           label: 'Budgets'      },
  { to: '/goals',        icon: Target,           label: 'Goals'        },
]

const MORE_NAV = [
  { to: '/analytics',   icon: BarChart2,  label: 'Analytics'    },
  { to: '/import',      icon: Upload,     label: 'Import CSV'   },
  { to: '/health',      icon: HeartPulse, label: 'Health Score' },
]

const ALL_NAV = [...PRIMARY_NAV, ...MORE_NAV]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [moreOpen,    setMoreOpen]    = useState(false)
  const location = useLocation()

  const pageTitle = ALL_NAV.find(n => location.pathname.startsWith(n.to))?.label || 'FinSmart'
  const isMoreActive = MORE_NAV.some(n => location.pathname.startsWith(n.to))

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden">

      {/* ── Desktop sidebar overlay ───────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar (desktop always visible, mobile slide-in) ─────────── */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 flex flex-col bg-white border-r border-surface-200
        transform transition-transform duration-200 ease-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-surface-100 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp size={17} className="text-white" />
          </div>
          <span className="font-semibold text-ink-900 text-lg tracking-tight">FinSmart</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden btn-icon"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {ALL_NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to} to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium
                transition-all duration-150 group
                ${isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-500 hover:bg-surface-100 hover:text-ink-800'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-brand-600' : 'text-ink-400 group-hover:text-ink-600'} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-surface-100 flex-shrink-0">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-surface-100 transition-colors">
            <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
              <User size={15} className="text-brand-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-800 truncate">{user?.name}</p>
              <p className="text-xs text-ink-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="btn-icon"
              title="Sign out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main content area ─────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="h-14 lg:h-16 bg-white border-b border-surface-200
                           flex items-center px-4 lg:px-6 gap-3 flex-shrink-0
                           sticky top-0 z-10">
          {/* Hamburger — mobile only */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden btn-icon -ml-1"
          >
            <Menu size={20} />
          </button>

          <h1 className="text-base font-semibold text-ink-900 flex-1 truncate">{pageTitle}</h1>

          <NotificationBell />
        </header>

        {/* Page content — bottom padding for mobile nav bar */}
        <main className="flex-1 overflow-y-auto overscroll-y-contain">
          <div className="p-4 lg:p-6 max-w-6xl mx-auto animate-fade-in pb-24 lg:pb-6">
            <Outlet />
          </div>
        </main>

        {/* ── Mobile bottom tab bar ──────────────────────────────────── */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-surface-200
                        shadow-nav z-20 bottom-nav flex-shrink-0">
          <div className="flex items-stretch h-16">
            {PRIMARY_NAV.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to} to={to}
                className={({ isActive }) => `
                  flex-1 flex flex-col items-center justify-center gap-1 py-2
                  transition-all duration-150 touch-manipulation select-none
                  ${isActive ? 'text-brand-600' : 'text-ink-400'}
                `}
              >
                {({ isActive }) => (
                  <>
                    <div className={`
                      w-12 h-7 flex items-center justify-center rounded-full transition-all
                      ${isActive ? 'bg-brand-100' : ''}
                    `}>
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-medium leading-none">{label}</span>
                  </>
                )}
              </NavLink>
            ))}

            {/* "More" tab */}
            <button
              onClick={() => setMoreOpen(true)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-2
                          transition-all duration-150 touch-manipulation select-none
                          ${isMoreActive ? 'text-brand-600' : 'text-ink-400'}`}
            >
              <div className={`w-12 h-7 flex items-center justify-center rounded-full transition-all
                ${isMoreActive ? 'bg-brand-100' : ''}`}>
                <MoreHorizontal size={20} />
              </div>
              <span className="text-[10px] font-medium leading-none">More</span>
            </button>
          </div>
        </nav>
      </div>

      {/* ── "More" bottom sheet ──────────────────────────────────────── */}
      {moreOpen && (
        <>
          <div className="sheet-overlay lg:hidden" onClick={() => setMoreOpen(false)} />
          <div className="sheet lg:hidden">
            {/* Sheet handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-surface-300 rounded-full" />
            </div>

            <div className="px-4 pt-3 pb-2">
              <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-3">More</p>
              <div className="space-y-1">
                {MORE_NAV.map(({ to, icon: Icon, label }) => (
                  <NavLink
                    key={to} to={to}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) => `
                      flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-medium
                      transition-all touch-manipulation
                      ${isActive
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-ink-700 hover:bg-surface-100'
                      }
                    `}
                  >
                    {({ isActive }) => (
                      <>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                          ${isActive ? 'bg-brand-100' : 'bg-surface-100'}`}>
                          <Icon size={19} className={isActive ? 'text-brand-600' : 'text-ink-500'} />
                        </div>
                        {label}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>

              {/* User section in sheet */}
              <div className="mt-4 pt-4 border-t border-surface-100">
                <div className="flex items-center gap-3 px-2">
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-800 truncate">{user?.name}</p>
                    <p className="text-xs text-ink-400 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { logout(); setMoreOpen(false) }}
                    className="flex items-center gap-2 text-sm text-red-500 font-medium
                               px-3 py-2 rounded-xl hover:bg-red-50 transition-colors touch-manipulation"
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </div>

              {/* Safe area spacer */}
              <div className="h-2" style={{ height: 'env(safe-area-inset-bottom)' }} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
