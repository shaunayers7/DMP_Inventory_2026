import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react'
import {
  useStockThresholds,
  useAddStockThreshold,
  useUpdateStockThreshold,
  useDeleteStockThreshold,
} from '@/hooks/useStockThresholds'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { FILAMENT_TYPES } from '@/types'
import type { StockThreshold } from '@/types'

const schema = z.object({
  type: z.string().min(1, 'Required'),
  color: z.string().min(1, 'Required'),
  min_grams: z.coerce.number().min(1, 'Must be > 0'),
})
type FormValues = z.infer<typeof schema>

export default function SettingsThresholds() {
  const { data: thresholds = [], isLoading } = useStockThresholds()
  const addMutation = useAddStockThreshold()
  const updateMutation = useUpdateStockThreshold()
  const deleteMutation = useDeleteStockThreshold()

  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StockThreshold | null>(null)

  const addForm = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { type: 'PLA', color: '', min_grams: 500 } })
  const editForm = useForm<FormValues>({ resolver: zodResolver(schema) })

  function startEdit(t: StockThreshold) {
    setEditingId(t.id)
    editForm.reset({ type: t.type, color: t.color, min_grams: t.min_grams })
  }

  async function submitAdd(values: FormValues) {
    await addMutation.mutateAsync(values)
    addForm.reset({ type: 'PLA', color: '', min_grams: 500 })
    setShowAddForm(false)
  }

  async function submitEdit(values: FormValues) {
    if (!editingId) return
    await updateMutation.mutateAsync({ id: editingId, ...values })
    setEditingId(null)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteMutation.mutateAsync(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-xl font-bold">Low Stock Thresholds</h1>
        <Button size="sm" onClick={() => setShowAddForm(true)}>
          <Plus size={16} /> Add
        </Button>
      </div>
      <p className="text-slate-500 text-xs mb-6">
        Alert triggers when all spools of a type+color combo fall below the minimum total grams.
      </p>

      {isLoading ? (
        <p className="text-slate-500 text-center py-8">Loading…</p>
      ) : thresholds.length === 0 ? (
        <p className="text-slate-500 text-center py-8">No thresholds set yet.</p>
      ) : (
        <div className="space-y-2">
          {thresholds.map(t => (
            <div key={t.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              {editingId === t.id ? (
                <form onSubmit={editForm.handleSubmit(submitEdit)} className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <Controller
                      name="type"
                      control={editForm.control}
                      render={({ field }) => (
                        <Select label="Type" {...field}>
                          {FILAMENT_TYPES.map(ft => <option key={ft} value={ft}>{ft}</option>)}
                        </Select>
                      )}
                    />
                    <Input label="Color" {...editForm.register('color')} error={editForm.formState.errors.color?.message} />
                    <Input label="Min (g)" type="number" {...editForm.register('min_grams')} error={editForm.formState.errors.min_grams?.message} />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={updateMutation.isPending}><Check size={14} /> Save</Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setEditingId(null)}><X size={14} /> Cancel</Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t.type} · {t.color}</p>
                    <p className="text-yellow-400 text-sm font-semibold">Alert below {t.min_grams}g</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => startEdit(t)}><Pencil size={14} /></Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(t)}><Trash2 size={14} className="text-red-400" /></Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAddForm} onClose={() => setShowAddForm(false)} title="Add Low Stock Threshold">
        <form onSubmit={addForm.handleSubmit(submitAdd)} className="space-y-4">
          <Controller
            name="type"
            control={addForm.control}
            render={({ field }) => (
              <Select label="Filament Type" {...field}>
                {FILAMENT_TYPES.map(ft => <option key={ft} value={ft}>{ft}</option>)}
              </Select>
            )}
          />
          <Input label="Color" placeholder="e.g. Black, Red, Tree Green" {...addForm.register('color')} error={addForm.formState.errors.color?.message} />
          <Input
            label="Minimum Total Grams"
            type="number"
            placeholder="e.g. 2000"
            hint="Alert when all spools of this type+color together fall below this"
            {...addForm.register('min_grams')}
            error={addForm.formState.errors.min_grams?.message}
          />
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1" disabled={addMutation.isPending}>
              {addMutation.isPending ? 'Saving…' : 'Add Threshold'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Threshold">
        <p className="text-slate-300 mb-6">
          Delete low stock alert for <strong>{deleteTarget?.type} {deleteTarget?.color}</strong>?
        </p>
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={confirmDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  )
}
