import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Filament } from '@/types'

const QUERY_KEY = ['filaments'] as const

export function useFilaments() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('filaments')
        .select('*, roller_config:roller_configs(*)')
        .order('roll_number')
      if (error) throw error
      return data as Filament[]
    }
  })
}

export function useFilament(rollNumber: string | undefined) {
  return useQuery({
    queryKey: [...QUERY_KEY, rollNumber],
    enabled: !!rollNumber,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('filaments')
        .select('*, roller_config:roller_configs(*)')
        .eq('roll_number', rollNumber!)
        .single()
      if (error) throw error
      return data as Filament
    }
  })
}

export function useAddFilament() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<Filament, 'id' | 'actual_filament_weight_grams' | 'created_at' | 'updated_at' | 'roller_config'>) => {
      const { data, error } = await supabase
        .from('filaments')
        .insert(values)
        .select('*, roller_config:roller_configs(*)')
        .single()
      if (error) throw error
      return data as Filament
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}

export function useUpdateFilament() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...values }: Partial<Omit<Filament, 'actual_filament_weight_grams' | 'roller_config'>> & { id: string }) => {
      const { data, error } = await supabase
        .from('filaments')
        .update(values)
        .eq('id', id)
        .select('*, roller_config:roller_configs(*)')
        .single()
      if (error) throw error
      return data as Filament
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      qc.invalidateQueries({ queryKey: [...QUERY_KEY, vars.id] })
    }
  })
}

export function useDeleteFilament() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('filaments').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}
