import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Plus,
  ScanLine,
  ShoppingCart,
  Settings,
  ChevronDown,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/add', icon: Plus, label: 'Add Spool' },
  { to: '/scan', icon: ScanLine, label: 'Scan QR' },
  { to: '/purchase', icon: ShoppingCart, label: 'Buy List' },
]

export default function Layout() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top header */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center justify-between sticky top-0 z-40 safe-top">
        <span className="font-bold text-sky-400 tracking-wide text-lg">DMP Inventory</span>
        <div className="relative">
          <button
            onClick={() => setSettingsOpen(o => !o)}
            className="flex items-center gap-1 text-slate-400 hover:text-slate-100 transition-colors text-sm"
          >
            <Settings size={18} />
            <ChevronDown size={14} />
          </button>
          {settingsOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setSettingsOpen(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 overflow-hidden">
                <button
                  className="w-full text-left px-4 py-3 text-sm hover:bg-slate-700 transition-colors"
                  onClick={() => { navigate('/settings/rollers'); setSettingsOpen(false) }}
                >
                  Roller Weights
                </button>
                <button
                  className="w-full text-left px-4 py-3 text-sm hover:bg-slate-700 transition-colors"
                  onClick={() => { navigate('/settings/thresholds'); setSettingsOpen(false) }}
                >
                  Low Stock Thresholds
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>

      {/* Bottom nav (mobile-style, works on desktop too) */}
      <nav className="bg-slate-800 border-t border-slate-700 flex safe-bottom sticky bottom-0 z-40">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs transition-colors ${
                isActive ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'
              }`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
