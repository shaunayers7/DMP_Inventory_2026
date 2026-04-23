import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, Scale, ScanLine, AlertTriangle, ShoppingCart, TrendingDown } from 'lucide-react'
import { useFilaments } from '@/hooks/useFilaments'
import { useStockThresholds } from '@/hooks/useStockThresholds'
import { Button } from '@/components/ui/Button'

export default function Dashboard() {
  const { data: filaments = [], isLoading } = useFilaments()
  const { data: thresholds = [] } = useStockThresholds()
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const total = filaments.length
    const totalWeight = filaments.reduce((s, f) => s + f.actual_filament_weight_grams, 0)
    const lowCount = filaments.filter(f => f.status === 'low' || f.status === 'empty').length

    // Group by type for weight breakdown
    const byType = filaments.reduce<Record<string, number>>((acc, f) => {
      acc[f.type] = (acc[f.type] ?? 0) + f.actual_filament_weight_grams
      return acc
    }, {})

    // Low stock combos
    const lowStockAlerts = thresholds.filter(t => {
      const matching = filaments.filter(
        f => f.type === t.type && f.color.toLowerCase() === t.color.toLowerCase() && f.status !== 'empty'
      )
      const total = matching.reduce((s, f) => s + f.actual_filament_weight_grams, 0)
      return total < t.min_grams
    })

    return { total, totalWeight, lowCount, byType, lowStockAlerts }
  }, [filaments, thresholds])

  const typeColors: Record<string, string> = {
    PLA: 'bg-sky-500',
    PLASILK: 'bg-purple-500',
    'PLA+': 'bg-blue-500',
    PETG: 'bg-emerald-500',
    ABS: 'bg-orange-500',
    ASA: 'bg-amber-500',
    TPU: 'bg-pink-500',
    NYLON: 'bg-red-500',
    OTHER: 'bg-slate-500',
  }

  const maxTypeWeight = Math.max(...Object.values(stats.byType), 1)

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">Dashboard</h1>

      {isLoading ? (
        <p className="text-slate-500 text-center py-12">Loading…</p>
      ) : (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center">
              <Package size={20} className="mx-auto mb-1 text-sky-400" />
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-slate-500">Spools</p>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center">
              <Scale size={20} className="mx-auto mb-1 text-emerald-400" />
              <p className="text-2xl font-bold">{(stats.totalWeight / 1000).toFixed(2)}</p>
              <p className="text-xs text-slate-500">kg total</p>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center">
              <TrendingDown size={20} className={`mx-auto mb-1 ${stats.lowCount > 0 ? 'text-yellow-400' : 'text-slate-600'}`} />
              <p className={`text-2xl font-bold ${stats.lowCount > 0 ? 'text-yellow-400' : ''}`}>{stats.lowCount}</p>
              <p className="text-xs text-slate-500">Low / Empty</p>
            </div>
          </div>

          {/* Scanner shortcut — prominent for phone */}
          <Button className="w-full" size="lg" onClick={() => navigate('/scan')}>
            <ScanLine size={22} /> Scan QR Code
          </Button>

          {/* Low stock alerts */}
          {stats.lowStockAlerts.length > 0 && (
            <div className="bg-yellow-950 border border-yellow-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-yellow-400" />
                  <h2 className="font-semibold text-yellow-300 text-sm">Low Stock Alerts</h2>
                </div>
                <Link to="/purchase" className="text-xs text-sky-400 hover:underline flex items-center gap-1">
                  <ShoppingCart size={13} /> View List
                </Link>
              </div>
              <div className="space-y-1">
                {stats.lowStockAlerts.map(t => {
                  const matching = filaments.filter(
                    f => f.type === t.type && f.color.toLowerCase() === t.color.toLowerCase()
                  )
                  const total = matching.reduce((s, f) => s + f.actual_filament_weight_grams, 0)
                  return (
                    <p key={t.id} className="text-sm text-yellow-200">
                      {t.type} · {t.color} — {total.toFixed(0)}g / {t.min_grams}g min
                    </p>
                  )
                })}
              </div>
            </div>
          )}

          {/* Weight by type */}
          {Object.keys(stats.byType).length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <h2 className="font-semibold text-sm text-slate-400 mb-4">Filament by Type</h2>
              <div className="space-y-3">
                {Object.entries(stats.byType)
                  .sort(([, a], [, b]) => b - a)
                  .map(([type, grams]) => (
                    <div key={type}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{type}</span>
                        <span className="text-slate-400">{(grams / 1000).toFixed(2)}kg</span>
                      </div>
                      <div className="bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${typeColors[type] ?? 'bg-slate-400'} transition-all`}
                          style={{ width: `${(grams / maxTypeWeight) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3">
            <Link to="/inventory" className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-sky-600 transition-colors text-center">
              <Package size={22} className="mx-auto mb-1 text-sky-400" />
              <p className="text-sm font-medium">View All Spools</p>
            </Link>
            <Link to="/add" className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-sky-600 transition-colors text-center">
              <span className="text-2xl block mb-1">＋</span>
              <p className="text-sm font-medium">Add Spool</p>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
