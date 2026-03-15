import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { generatePitch } from '@/lib/ai/generate-pitch'
import { sendPitchEmail } from '@/lib/outreach/email'

export async function POST(request: NextRequest) {
  const { deal_id, send = false } = await request.json()

  // Get deal with opportunity and creator
  const { data: deal, error } = await supabaseAdmin
    .from('p2_deals')
    .select('*, opportunity:p2_opportunities(*), creator:creators(*)')
    .eq('id', deal_id)
    .single()

  if (error || !deal) {
    return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
  }

  // Generate pitch
  const pitch = await generatePitch(deal.creator, deal.opportunity)

  // Update deal with pitch
  await supabaseAdmin
    .from('p2_deals')
    .update({
      pitch_message: `Subject: ${pitch.subject}\n\n${pitch.body}`,
      updated_at: new Date().toISOString(),
    })
    .eq('id', deal_id)

  // Send if requested
  if (send && deal.opportunity.brand_contact_email) {
    const result = await sendPitchEmail({
      to: deal.opportunity.brand_contact_email,
      subject: pitch.subject,
      body: pitch.body,
    })

    if (result.success) {
      await supabaseAdmin
        .from('p2_deals')
        .update({
          status: 'pitched',
          pitch_sent_at: new Date().toISOString(),
          pitch_channel: 'email',
        })
        .eq('id', deal_id)
    }

    return NextResponse.json({ pitch, sent: result.success, error: result.error })
  }

  return NextResponse.json({ pitch, sent: false })
}
