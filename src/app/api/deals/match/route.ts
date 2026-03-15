import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { matchCreatorsToOpportunity } from '@/lib/ai/match-creators'

export async function POST(request: NextRequest) {
  const { opportunity_id } = await request.json()

  const { data: opportunity, error } = await supabaseAdmin
    .from('p2_opportunities')
    .select('*')
    .eq('id', opportunity_id)
    .single()

  if (error || !opportunity) {
    return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
  }

  const matches = await matchCreatorsToOpportunity(opportunity)

  return NextResponse.json({
    matches: matches.map(m => ({
      creator: m.creator,
      score: m.score,
      reasons: m.reasons,
    })),
  })
}
