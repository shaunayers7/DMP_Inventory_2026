import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Scale, RefreshCw, Trash2, Pencil, Check, X } from 'lucide-react'
import { useFilament, useUpdateFilament, useDeleteFilament } from '@/hooks/useFilaments'
import { useRollerConfigs } from '@/hooks/useRollerConfigs'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { StatusBadge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import type { FilamentStatus } from '@/types'

const reweighSchema = z.object({
  gross_weight_grams: z.coerce.number().min(1, 'Enter a weight'),
})
type ReweighValues = z.infer<typeof reweighSchema>

function statusFromWeight(grams: number): FilamentStatus {
  if (grams <= 0) return 'empty'
  if (grams < 150) return 'low'
  return 'partial'
}

export default function SpoolDetail() {
  const { rollNumber } = useParams<{ rollNumber: string }>()
  const navigate = useNavigate()
  const { data: spool, isLoading } = useFilament(rollNumber)
  const { data: rollers = [] } = useRollerConfigs()
  const updateMutation = useUpdateFilament()
  const deleteMutation = useDeleteFilament()

  const [showReweigh, setShowReweigh] = useState(false)
  const [showSwapRoller, setShowSwapRoller] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [selectedNewRoller, setSelectedNewRoller] = useState('')
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesValue, setNotesValue] = useState('')

  const reweighForm = useForm<ReweighValues>({ resolver: zodResolver(reweighSchema) })
  const newGross = reweighForm.watch('gross_weight_grams')
  const newRollerObj = rollers.find(r => r.id === selectedNewRoller)

  async function submitReweigh(values: ReweighValues) {
    if (!spool) return
    const newActual = values.gross_weight_grams - spool.roller_weight_grams
    await updateMutation.mutateAsync({
      id: spool.id,
      gross_weight_grams: values.gross_weight_grams,
      status: statusFromWeight(newActual),
    })
    setShowReweigh(false)
    reweighForm.reset()
  }

  async function submitSwapRoller() {
    if (!spool || !newRollerObj) return
    const newRollerW = newRollerObj.weight_grams
    const newActual = spool.gross_weight_grams - newRollerW
    await updateMutation.mutateAsync({
      id: spool.id,
      roller_config_id: newRollerObj.id,
      roller_weight_grams: newRollerW,
      status: statusFromWeight(newActual),
    })
    setShowSwapRoller(false)
    setSelectedNewRoller('')
  }

  async function saveNotes() {
    if (!spool) return
    await updateMutation.mutateAsync({ id: spool.id, notes: notesValue })
    setEditingNotes(false)
  }

  async function confirmDelete() {
    if (!spool) return
    await deleteMutation.mutateAsync(spool.id)
    navigate('/inventory')
  }

  if (isLoading) return <p className="p-6 text-slate-500 text-center">Loading…</p>
  if (!spool) return (
    <div className="p-6 text-center">
      <p className="text-slate-400">Spool not found.</p>
      <Button variant="ghost" className="mt-4" onClick={() => navigate('/inventory')}>← Back</Button>
    </div>
  )

  const reweighNetPreview = typeof newGross === 'number' && newGross > 0
    ? newGross - spool.roller_weight_grams : null

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-slate-400 hover:text-slate-100 text-sm mb-4 transition-colors">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-2xl font-bold text-sky-300">{spool.roll_number}</p>
          <p className="text-slate-400">{spool.brand} · {spool.type} · {spool.color}</p>
        </div>
        <StatusBadge status={spool.status} />
      </div>

      {/* Weight card */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-4 text-center">
        <p className="text-slate-400 text-sm">Net Filament Weight</p>
        <p className={`text-4xl font-bold mt-1 ${spool.actual_filament_weight_grams < 150 ? 'text-yellow-400' : 'text-sky-300'}`}>
          {spool.actual_filament_weight_grams.toFixed(0)}g
        </p>
        <p className="text-slate-500 text-xs mt-1">
          Gross: {spool.gross_weight_grams}g · Roller: {spool.roller_weight_grams}g ({spool.roller_config?.name ?? 'unknown'})
        </p>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Button variant="secondary" onClick={() => { reweighForm.reset(); setShowReweigh(true) }}>
          <Scale size={16} /> Re-weigh
        </Button>
        <Button variant="secondary" onClick={() => { setSelectedNewRoller(''); setShowSwapRoller(true) }}>
          <RefreshCw size={16} /> Swap Roller
        </Button>
      </div>

      {/* Details */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl divide-y divide-slate-700 mb-4">
        {[
          ['Brand', spool.brand],
          ['Type', spool.type],
          ['Color', spool.color],
          ['Roll Number', spool.roll_number],
          spool.color_hex ? ['Color Hex', spool.color_hex] : null,
          spool.batch_code ? ['Batch Code', spool.batch_code] : null,
          ['Added', new Date(spool.created_at).toLocaleDateString()],
          ['Last Updated', new Date(spool.updated_at).toLocaleDateString()],
        ].filter(Boolean).map(([label, value]) => (
          <div key={label as string} className="flex justify-between items-center px-4 py-3 text-sm">
            <span className="text-slate-400">{label}</span>
            <span className="font-medium text-right">
              {label === 'Color' && spool.color_hex ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-slate-600" style={{ backgroundColor: spool.color_hex }} />
                  {value}
                </span>
              ) : value as string}
            </span>
          </div>
        ))}
      </div>

      {/* Notes */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-400">Notes</span>
          {!editingNotes ? (
            <Button variant="ghost" size="sm" onClick={() => { setNotesValue(spool.notes ?? ''); setEditingNotes(true) }}>
              <Pencil size={13} />
            </Button>
          ) : (
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={saveNotes}><Check size={13} /></Button>
              <Button variant="ghost" size="sm" onClick={() => setEditingNotes(false)}><X size={13} /></Button>
            </div>
          )}
        </div>
        {editingNotes ? (
          <textarea
            value={notesValue}
            onChange={e => setNotesValue(e.target.value)}
            rows={3}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
          />
        ) : (
          <p className="text-sm text-slate-300">{spool.notes || <span className="text-slate-500 italic">No notes</span>}</p>
        )}
      </div>

      {/* Delete */}
      <Button variant="danger" className="w-full" onClick={() => setShowDeleteConfirm(true)}>
        <Trash2 size={16} /> Delete Spool
      </Button>

      {/* Re-weigh Modal */}
      <Modal open={showReweigh} onClose={() => setShowReweigh(false)} title="Re-weigh Spool">
        <p className="text-slate-400 text-sm mb-4">
          Current roller: <strong>{spool.roller_config?.name ?? 'unknown'}</strong> ({spool.roller_weight_grams}g)
        </p>
        <form onSubmit={reweighForm.handleSubmit(submitReweigh)} className="space-y-4">
          <Input
            label="New Gross Weight (g)"
            type="number"
            step="1"
            placeholder="Enter weight from scale"
            {...reweighForm.register('gross_weight_grams')}
            error={reweighForm.formState.errors.gross_weight_grams?.message}
          />
          {reweighNetPreview !== null && (
            <div className="bg-slate-900 rounded-xl p-4 text-center border border-sky-800">
              <p className="text-slate-400 text-sm">New Net Weight</p>
              <p className={`text-2xl font-bold ${reweighNetPreview < 0 ? 'text-red-400' : 'text-sky-300'}`}>
                {reweighNetPreview.toFixed(0)}g
              </p>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1" disabled={updateMutation.isPending || (reweighNetPreview !== null && reweighNetPreview < 0)}>
              {updateMutation.isPending ? 'Saving…' : 'Save Weight'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowReweigh(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Swap Roller Modal */}
      <Modal open={showSwapRoller} onClose={() => setShowSwapRoller(false)} title="Swap Roller">
        <p className="text-slate-400 text-sm mb-4">
          Current roller: <strong>{spool.roller_config?.name ?? 'none'}</strong> ({spool.roller_weight_grams}g)
        </p>
        <div className="space-y-4">
          <Select
            label="New Roller"
            value={selectedNewRoller}
            onChange={e => setSelectedNewRoller(e.target.value)}
          >
            <option value="">-- Select roller --</option>
            {rollers.map(r => (
              <option key={r.id} value={r.id}>{r.name} ({r.weight_grams}g)</option>
            ))}
          </Select>

          {newRollerObj && (
            <div className="bg-slate-900 rounded-xl p-4 text-center border border-sky-800">
              <p className="text-slate-400 text-sm">New Net Weight</p>
              <p className="text-2xl font-bold text-sky-300">
                {(spool.gross_weight_grams - newRollerObj.weight_grams).toFixed(0)}g
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {spool.gross_weight_grams}g − {newRollerObj.weight_grams}g
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button className="flex-1" disabled={!selectedNewRoller || updateMutation.isPending} onClick={submitSwapRoller}>
              {updateMutation.isPending ? 'Saving…' : 'Swap Roller'}
            </Button>
            <Button variant="secondary" onClick={() => setShowSwapRoller(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Spool">
        <p className="text-slate-300 mb-6">
          Permanently delete <strong className="text-sky-300">{spool.roll_number}</strong>? This cannot be undone.
        </p>
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={confirmDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  )
}
