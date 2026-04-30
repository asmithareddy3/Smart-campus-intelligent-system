import { createClient } from '@supabase/supabase-js'

export function initSupabase() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase credentials in environment variables')
  }
  
  return createClient(supabaseUrl, supabaseAnonKey)
}

export async function queryTable(supabase, table, filters = {}) {
  let query = supabase.from(table).select('*')
  
  Object.entries(filters).forEach(([key, value]) => {
    query = query.eq(key, value)
  })
  
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function insertData(supabase, table, data) {
  const { data: result, error } = await supabase
    .from(table)
    .insert(data)
  if (error) throw error
  return result
}

export async function updateData(supabase, table, id, updates) {
  const { data, error } = await supabase
    .from(table)
    .update(updates)
    .eq('id', id)
  if (error) throw error
  return data
}
