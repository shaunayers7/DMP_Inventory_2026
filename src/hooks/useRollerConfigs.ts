import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { RollerConfig } from '@/types'

const QUERY_KEY = ['roller_configs'] as const

export function useRollerConfigs() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('roller_configs')
        .select('*')
        .order('name')
      if (error) throw error
      return data as RollerConfig[]
    }
  })
}

export function useAddRollerConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<RollerConfig, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('roller_configs')
        .insert(values)
        .select()
        .single()
      if (error) throw error
      return data as RollerConfig
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}

export function useUpdateRollerConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...values }: Partial<RollerConfig> & { id: string }) => {
      const { data, error } = await supabase
        .from('roller_configs')
        .update(values)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as RollerConfig
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}

export function useDeleteRollerConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('roller_configs').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}
