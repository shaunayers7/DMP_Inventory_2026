import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardCopy, Check, AlertTriangle } from 'lucide-react'
import { useFilaments } from '@/hooks/useFilaments'
import { useStockThresholds } from '@/hooks/useStockThresholds'
import { Button } from '@/components/ui/Button'
import type { LowStockItem } from '@/types'

export default function PurchaseList() {
  const { data: filaments = [] } = useFilaments()
  const { data: thresholds = [] } = useStockThresholds()
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState(false)

  const lowStockItems = useMemo<LowStockItem[]>(() => {
    return thresholds
      .map(t => {
        const matching = filaments.filter(
          f => f.type === t.type && f.color.toLowerCase() === t.color.toLowerCase() && f.status !== 'empty'
        )
        const total = matching.reduce((sum, f) => sum + f.actual_filament_weight_grams, 0)
        return {
          type: t.type,
          color: t.color,
          total_grams: total,
          min_grams: t.min_grams,
          spool_count: matching.length,
          threshold_id: t.id,
        }
      })
      .filter(item => item.total_grams < item.min_grams)
  }, [filaments, thresholds])

  const allItems = useMemo<LowStockItem[]>(() => {
    return thresholds.map(t => {
      const matching = filaments.filter(
        f => f.type === t.type && f.color.toLowerCase() === t.color.toLowerCase() && f.status !== 'empty'
      )
      const total = matching.reduce((sum, f) => sum + f.actual_filament_weight_grams, 0)
      return {
        type: t.type,
        color: t.color,
        total_grams: total,
        min_grams: t.min_grams,
        spool_count: matching.length,
        threshold_id: t.id,
      }
    })
  }, [filaments, thresholds])

  function toggleItem(key: string) {
    setChecked(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function copyList() {
    const lines = [...checked].map(key => {
      const item = lowStockItems.find(i => `${i.type}_${i.color}` === key)
      if (!item) return null
      return `• ${item.type} - ${item.color} (${item.total_grams.toFixed(0)}g remaining, need >${item.min_grams}g)`
    }).filter(Boolean)

    const text = `Purchase List — ${new Date().toLocaleDateString()}\n\n${lines.join('\n')}`
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (thresholds.length === 0) {
    return (
      <div className="p-6 text-center text-slate-500">
        <p>No thresholds configured yet.</p>
        <Link to="/settings/thresholds" className="text-sky-400 underline text-sm mt-2 inline-block">
          Set up low-stock thresholds →
        </Link>
      </div>
    )
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-xl font-bold">Purchase List</h1>
        {checked.size > 0 && (
          <Button size="sm" onClick={copyList}>
            {copied ? <><Check size={14} /> Copied!</> : <><ClipboardCopy size={14} /> Copy ({checked.size})</>}
          </Button>
        )}
      </div>
      <p className="text-slate-500 text-xs mb-6">
        Check items you need to order, then copy the list.
      </p>

      {lowStockItems.length === 0 ? (
        <div className="text-center py-12 text-green-400">
          <Check size={40} className="mx-auto mb-3" />
          <p className="font-medium">All stock levels OK!</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 bg-yellow-950 border border-yellow-700 rounded-xl px-4 py-3 mb-4">
            <AlertTriangle size={16} className="text-yellow-400 flex-shrink-0" />
            <p className="text-yellow-300 text-sm">{lowStockItems.length} item{lowStockItems.length !== 1 ? 's' : ''} below threshold</p>
          </div>
          <div className="space-y-2 mb-8">
            {lowStockItems.map(item => {
              const key = `${item.type}_${item.color}`
              const isChecked = checked.has(key)
              const pct = Math.round((item.total_grams / item.min_grams) * 100)
              return (
                <label key={key} className={`flex items-start gap-3 bg-slate-800 border rounded-xl p-4 cursor-pointer transition-colors ${isChecked ? 'border-sky-600' : 'border-slate-700'}`}>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleItem(key)}
                    className="mt-1 w-4 h-4 rounded accent-sky-500"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{item.type} · {item.color}</p>
                    <div className="mt-1.5 bg-slate-700 rounded-full h-1.5 w-full">
                      <div
                        className="bg-yellow-500 h-1.5 rounded-full"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {item.total_grams.toFixed(0)}g / {item.min_grams}g min
                      {item.spool_count > 0 ? ` · ${item.spool_count} spool${item.spool_count !== 1 ? 's' : ''}` : ' · no stock'}
                    </p>
                  </div>
                </label>
              )
            })}
          </div>
        </>
      )}

      {/* All thresholds overview */}
      {allItems.filter(i => i.total_grams >= i.min_grams).length > 0 && (
        <>
          <h2 className="text-sm font-medium text-slate-500 mb-2">All Tracked Items</h2>
          <div className="space-y-2">
            {allItems.filter(i => i.total_grams >= i.min_grams).map(item => {
              const pct = Math.round((item.total_grams / item.min_grams) * 100)
              return (
                <div key={`${item.type}_${item.color}`} className="flex items-center gap-4 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.type} · {item.color}</p>
                    <p className="text-xs text-slate-500">{item.total_grams.toFixed(0)}g / {item.min_grams}g</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-green-400 font-medium">{pct}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
