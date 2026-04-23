import { useState, useMemo } from 'react'
import { Search, Filter } from 'lucide-react'
import { useFilaments } from '@/hooks/useFilaments'
import { SpoolCard } from '@/components/SpoolCard'
import { FILAMENT_TYPES } from '@/types'

export default function Inventory() {
  const { data: filaments = [], isLoading } = useFilaments()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const filtered = useMemo(() => {
    return filaments.filter(f => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        f.roll_number.toLowerCase().includes(q) ||
        f.color.toLowerCase().includes(q) ||
        f.brand.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q)
      const matchType = typeFilter === 'ALL' || f.type === typeFilter
      const matchStatus = statusFilter === 'ALL' || f.status === statusFilter
      return matchSearch && matchType && matchStatus
    })
  }, [filaments, search, typeFilter, statusFilter])

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Inventory</h1>

      {/* Search */}
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          placeholder="Search roll number, color, brand…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-slate-800 border border-slate-600 rounded-xl pl-9 pr-3 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        <Filter size={16} className="flex-shrink-0 text-slate-500 self-center" />
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="bg-slate-800 border border-slate-600 rounded-lg px-2 py-1 text-sm text-slate-100 flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="ALL">All Types</option>
          {FILAMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="bg-slate-800 border border-slate-600 rounded-lg px-2 py-1 text-sm text-slate-100 flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="ALL">All Status</option>
          <option value="sealed">Sealed</option>
          <option value="partial">In Use</option>
          <option value="low">Low</option>
          <option value="empty">Empty</option>
        </select>
      </div>

      {/* Count */}
      <p className="text-xs text-slate-500 mb-3">
        {filtered.length} spool{filtered.length !== 1 ? 's' : ''}
        {filaments.length !== filtered.length ? ` of ${filaments.length}` : ''}
      </p>

      {/* List */}
      {isLoading ? (
        <p className="text-slate-500 text-center py-12">Loading inventory…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <p>{filaments.length === 0 ? 'No spools yet. Add your first spool!' : 'No matches.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map(f => <SpoolCard key={f.id} filament={f} />)}
        </div>
      )}
    </div>
  )
}
