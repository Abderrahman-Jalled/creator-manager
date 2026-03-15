import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()

  // If creator replied YES, onboard them
  if (body.status === 'replied_yes') {
    const { data: outreach } = await supabaseAdmin
      .from('p2_creator_outreach')
      .select('creator_id, channel')
      .eq('id', id)
      .single()

    if (outreach) {
      await supabaseAdmin
        .from('creators')
        .update({
          is_active_in_p2: true,
          p2_onboarded_at: new Date().toISOString(),
          p2_onboarding_channel: outreach.channel,
        })
        .eq('id', outreach.creator_id)
    }
  }

  const { data, error } = await supabaseAdmin
    .from('p2_creator_outreach')
    .update({ ...body, responded_at: body.status?.startsWith('replied') ? new Date().toISOString() : undefined })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
