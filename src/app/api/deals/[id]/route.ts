import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()

  // If deal is being closed, calculate commission
  if (body.status === 'closed_won' && body.deal_amount) {
    body.our_commission = body.deal_amount * 0.10
  }

  const { data, error } = await supabaseAdmin
    .from('p2_deals')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, opportunity:p2_opportunities(*), creator:creators(*)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
