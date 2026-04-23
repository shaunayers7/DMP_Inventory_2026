import { supabase } from './supabase'

/**
 * Normalizes a string for use in a roll number segment.
 * e.g. "Tree Green" → "TREEGREEN", "PLA+" → "PLAPLUS"
 */
function normalizeSegment(value: string): string {
  return value
    .toUpperCase()
    .replace(/\+/g, 'PLUS')
    .replace(/[^A-Z0-9]/g, '')
}

/**
 * Generates the next roll number for a given type.
 * Format: {TYPE}_{COLOR}_{NNN}
 * e.g. PLA_RED_001, PLASILK_GOLD_002
 *
 * Uses a DB sequence table to ensure uniqueness.
 */
export async function generateRollNumber(type: string, color: string): Promise<string> {
  const typeKey = normalizeSegment(type)
  const colorKey = normalizeSegment(color)

  // Upsert sequence row and increment atomically
  const { data, error } = await supabase.rpc('increment_roll_sequence', { p_type: typeKey })

  if (error) {
    // Fallback: fetch + manual increment (less safe but works if RPC not deployed)
    const { data: seq } = await supabase
      .from('roll_number_sequences')
      .select('last_sequence')
      .eq('type', typeKey)
      .maybeSingle()

    const next = (seq?.last_sequence ?? 0) + 1

    await supabase
      .from('roll_number_sequences')
      .upsert({ type: typeKey, last_sequence: next }, { onConflict: 'type' })

    return `${typeKey}_${colorKey}_${String(next).padStart(3, '0')}`
  }

  return `${typeKey}_${colorKey}_${String(data as number).padStart(3, '0')}`
}
