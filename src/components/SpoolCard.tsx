import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/ui/Badge'
import type { Filament } from '@/types'

interface SpoolCardProps {
  filament: Filament
}

export function SpoolCard({ filament }: SpoolCardProps) {
  const netWeight = filament.actual_filament_weight_grams

  return (
    <Link
      to={`/spool/${encodeURIComponent(filament.roll_number)}`}
      className="block bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-sky-600 hover:bg-slate-750 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {filament.color_hex && (
            <span
              className="w-4 h-4 rounded-full flex-shrink-0 border border-slate-600"
              style={{ backgroundColor: filament.color_hex }}
            />
          )}
          <div className="min-w-0">
            <p className="font-mono text-sky-300 text-sm font-semibold truncate">
              {filament.roll_number}
            </p>
            <p className="text-slate-300 text-sm truncate">
              {filament.brand} · {filament.color}
            </p>
          </div>
        </div>
        <StatusBadge status={filament.status} />
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-400">{filament.type}</span>
        <span className={`font-semibold ${netWeight < 100 ? 'text-yellow-400' : 'text-slate-100'}`}>
          {netWeight.toFixed(0)}g
        </span>
      </div>

      {filament.roller_config && (
        <p className="mt-1 text-xs text-slate-500">
          Roller: {filament.roller_config.name} ({filament.roller_weight_grams}g)
        </p>
      )}
    </Link>
  )
}
