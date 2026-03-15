import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function GET() {
  try {
    const [
      { count: totalCreators },
      { count: activeCreators },
      { count: totalOpportunities },
      { count: activeOpportunities },
      { count: totalDeals },
      { data: dealsByStatus },
      { data: recentDeals },
      { data: revenueData },
    ] = await Promise.all([
      supabaseAdmin.from('creators').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('creators').select('*', { count: 'exact', head: true }).eq('is_active_in_p2', true),
      supabaseAdmin.from('p2_opportunities').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('p2_opportunities').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabaseAdmin.from('p2_deals').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('p2_deals').select('status'),
      supabaseAdmin.from('p2_deals').select('*, opportunity:p2_opportunities(brand_name), creator:creators(display_name)').order('updated_at', { ascending: false }).limit(10),
      supabaseAdmin.from('p2_deals').select('deal_amount, our_commission').in('status', ['closed_won', 'paid']),
    ])

    // Calculate revenue
    const totalRevenue = (revenueData || []).reduce((sum, d) => sum + (d.our_commission || 0), 0)
    const totalDealValue = (revenueData || []).reduce((sum, d) => sum + (d.deal_amount || 0), 0)

    // Count deals by status
    const statusCounts: Record<string, number> = {}
    for (const deal of dealsByStatus || []) {
      statusCounts[deal.status] = (statusCounts[deal.status] || 0) + 1
    }

    return NextResponse.json({
      creators: { total: totalCreators, active: activeCreators },
      opportunities: { total: totalOpportunities, active: activeOpportunities },
      deals: { total: totalDeals, byStatus: statusCounts },
      revenue: { total: totalRevenue, dealValue: totalDealValue },
      recentDeals,
    })
  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json({ error: 'Failed to get stats' }, { status: 500 })
  }
}
