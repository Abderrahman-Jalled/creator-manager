import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const activeOnly = searchParams.get('active') === 'true'
  const page = parseInt(searchParams.get('page') || '1')
  const pageSize = 50

  let query = supabaseAdmin
    .from('creators')
    .select('*', { count: 'exact' })
    .gte('data_quality_score', 40)
    .order('max_followers', { ascending: false })

  if (activeOnly) {
    query = query.eq('is_active_in_p2', true)
  }

  const from = (page - 1) * pageSize
  query = query.range(from, from + pageSize - 1)

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ creators: data, total: count })
}
