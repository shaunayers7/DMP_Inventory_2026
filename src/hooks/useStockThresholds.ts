import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { StockThreshold } from '@/types'

const QUERY_KEY = ['stock_thresholds'] as const

export function useStockThresholds() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_thresholds')
        .select('*')
        .order('type')
        .order('color')
      if (error) throw error
      return data as StockThreshold[]
    }
  })
}

export function useAddStockThreshold() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<StockThreshold, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('stock_thresholds')
        .insert(values)
        .select()
        .single()
      if (error) throw error
      return data as StockThreshold
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}

export function useUpdateStockThreshold() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...values }: Partial<StockThreshold> & { id: string }) => {
      const { data, error } = await supabase
        .from('stock_thresholds')
        .update(values)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as StockThreshold
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}

export function useDeleteStockThreshold() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stock_thresholds').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY })
  })
}
