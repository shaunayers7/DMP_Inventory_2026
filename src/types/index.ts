// ============================================================
// Core TypeScript types for DMP Inventory 2026
// ============================================================

export type FilamentStatus = 'sealed' | 'partial' | 'low' | 'empty'

export type FilamentType = 'PLA' | 'PLASILK' | 'PLA+' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'NYLON' | 'OTHER'

export const FILAMENT_TYPES: FilamentType[] = [
  'PLA', 'PLASILK', 'PLA+', 'PETG', 'ABS', 'ASA', 'TPU', 'NYLON', 'OTHER'
]

export const BRANDS = ['Bambu', 'Jayo', 'iBoss', 'Elegoo', 'Generic', 'Other'] as const
export type Brand = typeof BRANDS[number]

export interface RollerConfig {
  id: string
  name: string
  weight_grams: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Filament {
  id: string
  roll_number: string
  brand: string
  type: string
  color: string
  color_hex: string | null
  batch_code: string | null
  gross_weight_grams: number
  roller_config_id: string | null
  roller_weight_grams: number
  actual_filament_weight_grams: number
  status: FilamentStatus
  notes: string | null
  created_at: string
  updated_at: string
  // joined
  roller_config?: RollerConfig | null
}

export interface StockThreshold {
  id: string
  type: string
  color: string
  min_grams: number
  created_at: string
  updated_at: string
}

export interface RollNumberSequence {
  type: string
  last_sequence: number
}

// Used for the Purchase List derived view
export interface LowStockItem {
  type: string
  color: string
  total_grams: number
  min_grams: number
  spool_count: number
  threshold_id: string
}

// Form types
export interface AddSpoolFormValues {
  brand: string
  type: string
  color: string
  color_hex: string
  batch_code: string
  gross_weight_grams: number | ''
  roller_config_id: string
  notes: string
}

export interface ReweighFormValues {
  gross_weight_grams: number | ''
}
