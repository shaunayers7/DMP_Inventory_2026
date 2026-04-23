import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle, Copy } from 'lucide-react'
import { useRollerConfigs } from '@/hooks/useRollerConfigs'
import { useAddFilament } from '@/hooks/useFilaments'
import { generateRollNumber } from '@/lib/naming'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { BRANDS, FILAMENT_TYPES } from '@/types'
import type { FilamentStatus } from '@/types'

const schema = z.object({
  brand: z.string().min(1, 'Required'),
  type: z.string().min(1, 'Required'),
  color: z.string().min(1, 'Required'),
  color_hex: z.string().optional(),
  batch_code: z.string().optional(),
  gross_weight_grams: z.coerce.number().min(1, 'Enter a weight'),
  roller_config_id: z.string(),
  status: z.enum(['sealed', 'partial', 'low', 'empty']),
  notes: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

export default function AddSpool() {
  const navigate = useNavigate()
  const { data: rollers = [] } = useRollerConfigs()
  const addFilament = useAddFilament()
  const [successRollNumber, setSuccessRollNumber] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      brand: 'Bambu',
      type: 'PLA',
      color: '',
      color_hex: '',
      batch_code: '',
      gross_weight_grams: '' as unknown as number,
      roller_config_id: '',
      status: 'partial',
      notes: '',
    }
  })

  const selectedRollerId = watch('roller_config_id')
  const grossWeight = watch('gross_weight_grams')
  const selectedRoller = rollers.find(r => r.id === selectedRollerId)
  const rollerWeight = selectedRoller?.weight_grams ?? 0
  const netWeight = typeof grossWeight === 'number' && grossWeight > 0
    ? grossWeight - rollerWeight
    : null

  function applyPreset(netGrams: number) {
    const roller = rollers.find(r => r.id === selectedRollerId)
    const rw = roller?.weight_grams ?? 0
    setValue('gross_weight_grams', netGrams + rw)
    setValue('status', 'sealed')
  }

  async function onSubmit(values: FormValues) {
    const roller = rollers.find(r => r.id === values.roller_config_id)
    const rollerW = roller?.weight_grams ?? 0
    const rollNumber = await generateRollNumber(values.type, values.color)

    await addFilament.mutateAsync({
      roll_number: rollNumber,
      brand: values.brand,
      type: values.type,
      color: values.color,
      color_hex: values.color_hex || null,
      batch_code: values.batch_code || null,
      gross_weight_grams: values.gross_weight_grams,
      roller_config_id: values.roller_config_id || null,
      roller_weight_grams: rollerW,
      status: values.status as FilamentStatus,
      notes: values.notes || null,
    })

    setSuccessRollNumber(rollNumber)
  }

  function copyRollNumber() {
    if (!successRollNumber) return
    navigator.clipboard.writeText(successRollNumber).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (successRollNumber) {
    return (
      <div className="p-6 max-w-md mx-auto flex flex-col items-center text-center gap-6 pt-12">
        <CheckCircle size={56} className="text-green-400" />
        <div>
          <p className="text-slate-400 text-sm mb-2">Spool added! Your roll number is:</p>
          <p className="font-mono text-3xl font-bold text-sky-300 bg-slate-800 border border-slate-600 rounded-xl px-6 py-4 tracking-widest">
            {successRollNumber}
          </p>
        </div>
        <p className="text-slate-400 text-sm">
          Type this into your <strong>Nekko PM220</strong> to print the QR label, then stick it on the spool.
        </p>
        <div className="flex gap-3 w-full">
          <Button variant="secondary" className="flex-1" onClick={copyRollNumber}>
            <Copy size={16} /> {copied ? 'Copied!' : 'Copy'}
          </Button>
          <Button className="flex-1" onClick={() => { setSuccessRollNumber(null) }}>
            Add Another
          </Button>
        </div>
        <Button variant="ghost" onClick={() => navigate('/inventory')}>
          Go to Inventory
        </Button>
      </div>
    )
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-6">Add Spool</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Brand + Type */}
        <div className="grid grid-cols-2 gap-3">
          <Controller
            name="brand"
            control={control}
            render={({ field }) => (
              <Select label="Brand" {...field} error={errors.brand?.message}>
                {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
              </Select>
            )}
          />
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Select label="Type" {...field} error={errors.type?.message}>
                {FILAMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </Select>
            )}
          />
        </div>

        {/* Color */}
        <div className="grid grid-cols-3 gap-3 items-end">
          <div className="col-span-2">
            <Input label="Color" placeholder="e.g. Red, Tree Green, Hawaii" {...register('color')} error={errors.color?.message} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-300">Hex (opt)</label>
            <input type="color" {...register('color_hex')} className="h-10 w-full rounded-lg bg-slate-800 border border-slate-600 cursor-pointer p-1" />
          </div>
        </div>

        {/* Roller */}
        <Controller
          name="roller_config_id"
          control={control}
          render={({ field }) => (
            <Select label="Roller Type" {...field} error={errors.roller_config_id?.message}>
              <option value="">-- Select roller --</option>
              {rollers.map(r => (
                <option key={r.id} value={r.id}>{r.name} ({r.weight_grams}g)</option>
              ))}
            </Select>
          )}
        />

        {/* Quick presets */}
        {selectedRollerId && (
          <div>
            <p className="text-xs text-slate-500 mb-2">Quick presets (net filament weight):</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => applyPreset(1000)}>
                1000g (sealed)
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => applyPreset(1100)}>
                1100g (Jayo XL)
              </Button>
            </div>
          </div>
        )}

        {/* Gross weight */}
        <Input
          label="Gross Weight (g) — filament + roller combined"
          type="number"
          step="1"
          placeholder="Enter weight from scale"
          {...register('gross_weight_grams')}
          error={errors.gross_weight_grams?.message}
        />

        {/* Live net weight display */}
        {netWeight !== null && (
          <div className={`rounded-xl p-4 border text-center ${netWeight < 0 ? 'bg-red-950 border-red-700' : 'bg-slate-800 border-sky-700'}`}>
            <p className="text-sm text-slate-400">Net Filament Weight</p>
            <p className={`text-3xl font-bold ${netWeight < 0 ? 'text-red-400' : 'text-sky-300'}`}>
              {netWeight.toFixed(0)}g
            </p>
            {selectedRoller && (
              <p className="text-xs text-slate-500 mt-1">
                {grossWeight}g gross − {rollerWeight}g roller ({selectedRoller.name})
              </p>
            )}
          </div>
        )}

        {/* Status */}
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select label="Status" {...field}>
              <option value="sealed">Sealed (never opened)</option>
              <option value="partial">Partial / In Use</option>
              <option value="low">Low</option>
              <option value="empty">Empty</option>
            </Select>
          )}
        />

        {/* Optional fields */}
        <Input label="Batch Code (optional)" placeholder="e.g. 111156" {...register('batch_code')} />
        <Input label="Notes (optional)" placeholder="Any notes" {...register('notes')} />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={addFilament.isPending || netWeight === null || netWeight < 0}
        >
          {addFilament.isPending ? 'Saving…' : 'Add Spool →'}
        </Button>

        {addFilament.isError && (
          <p className="text-red-400 text-sm text-center">
            Error: {(addFilament.error as Error).message}
          </p>
        )}
      </form>
    </div>
  )
}
