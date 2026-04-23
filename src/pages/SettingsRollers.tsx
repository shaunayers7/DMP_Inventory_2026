import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react'
import {
  useRollerConfigs,
  useAddRollerConfig,
  useUpdateRollerConfig,
  useDeleteRollerConfig,
} from '@/hooks/useRollerConfigs'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import type { RollerConfig } from '@/types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  weight_grams: z.coerce.number().min(0, 'Weight must be 0 or more'),
  notes: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

export default function SettingsRollers() {
  const { data: rollers = [], isLoading } = useRollerConfigs()
  const addMutation = useAddRollerConfig()
  const updateMutation = useUpdateRollerConfig()
  const deleteMutation = useDeleteRollerConfig()

  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<RollerConfig | null>(null)

  const addForm = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { weight_grams: 0, notes: '' } })
  const editForm = useForm<FormValues>({ resolver: zodResolver(schema) })

  function startEdit(roller: RollerConfig) {
    setEditingId(roller.id)
    editForm.reset({ name: roller.name, weight_grams: roller.weight_grams, notes: roller.notes ?? '' })
  }

  async function submitAdd(values: FormValues) {
    await addMutation.mutateAsync({ name: values.name, weight_grams: values.weight_grams, notes: values.notes ?? null })
    addForm.reset()
    setShowAddForm(false)
  }

  async function submitEdit(values: FormValues) {
    if (!editingId) return
    await updateMutation.mutateAsync({ id: editingId, name: values.name, weight_grams: values.weight_grams, notes: values.notes ?? null })
    setEditingId(null)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteMutation.mutateAsync(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Roller Weights</h1>
        <Button size="sm" onClick={() => setShowAddForm(true)}>
          <Plus size={16} /> Add Roller
        </Button>
      </div>

      {isLoading ? (
        <p className="text-slate-500 text-center py-8">Loading…</p>
      ) : (
        <div className="space-y-2">
          {rollers.map(roller => (
            <div key={roller.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              {editingId === roller.id ? (
                <form onSubmit={editForm.handleSubmit(submitEdit)} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Name"
                      {...editForm.register('name')}
                      error={editForm.formState.errors.name?.message}
                    />
                    <Input
                      label="Weight (g)"
                      type="number"
                      step="0.1"
                      {...editForm.register('weight_grams')}
                      error={editForm.formState.errors.weight_grams?.message}
                    />
                  </div>
                  <Input label="Notes (optional)" {...editForm.register('notes')} />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={updateMutation.isPending}>
                      <Check size={14} /> Save
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      <X size={14} /> Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{roller.name}</p>
                    <p className="text-sky-400 font-semibold text-sm">{roller.weight_grams}g</p>
                    {roller.notes && <p className="text-slate-500 text-xs mt-0.5">{roller.notes}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => startEdit(roller)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(roller)}>
                      <Trash2 size={14} className="text-red-400" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAddForm} onClose={() => setShowAddForm(false)} title="Add Roller">
        <form onSubmit={addForm.handleSubmit(submitAdd)} className="space-y-4">
          <Input
            label="Roller Name"
            placeholder="e.g. Bambu White"
            {...addForm.register('name')}
            error={addForm.formState.errors.name?.message}
          />
          <Input
            label="Weight (grams)"
            type="number"
            step="0.1"
            placeholder="212"
            {...addForm.register('weight_grams')}
            error={addForm.formState.errors.weight_grams?.message}
          />
          <Input
            label="Notes (optional)"
            placeholder="Any notes about this roller"
            {...addForm.register('notes')}
          />
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1" disabled={addMutation.isPending}>
              {addMutation.isPending ? 'Saving…' : 'Add Roller'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Roller">
        <p className="text-slate-300 mb-6">
          Delete <strong>{deleteTarget?.name}</strong>? Spools using this roller will keep their current weight snapshot.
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
