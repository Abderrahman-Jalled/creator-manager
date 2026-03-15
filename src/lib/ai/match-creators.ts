import { supabaseAdmin } from '@/lib/supabase/admin'
import { Opportunity, Creator } from '@/lib/types'

interface MatchScore {
  creator: Creator
  score: number
  reasons: string[]
}

export async function matchCreatorsToOpportunity(opportunity: Opportunity, limit: number = 20): Promise<MatchScore[]> {
  // Build query to find potential matches
  let query = supabaseAdmin
    .from('creators')
    .select('*')
    .eq('is_active_in_p2', true)
    .gte('data_quality_score', 40)

  // Filter by desired niches
  if (opportunity.desired_niches && opportunity.desired_niches.length > 0) {
    query = query.in('primary_niche', opportunity.desired_niches)
  }

  // Filter by desired countries
  if (opportunity.desired_countries && opportunity.desired_countries.length > 0) {
    query = query.in('country', opportunity.desired_countries)
  }

  // Filter by follower range
  if (opportunity.desired_follower_min) {
    query = query.gte('max_followers', opportunity.desired_follower_min)
  }
  if (opportunity.desired_follower_max) {
    query = query.lte('max_followers', opportunity.desired_follower_max)
  }

  const { data: creators } = await query.limit(100)
  if (!creators || creators.length === 0) return []

  // Score each creator
  const scored: MatchScore[] = creators.map(creator => {
    let score = 0
    const reasons: string[] = []

    // Niche match (30 points)
    if (opportunity.desired_niches?.includes(creator.primary_niche)) {
      score += 30
      reasons.push(`Primary niche match: ${creator.primary_niche}`)
    } else if (creator.secondary_niches?.some((n: string) => opportunity.desired_niches?.includes(n))) {
      score += 15
      reasons.push('Secondary niche match')
    }

    // Country match (20 points)
    if (opportunity.desired_countries?.includes(creator.country)) {
      score += 20
      reasons.push(`Country match: ${creator.country_name}`)
    }

    // Platform match (15 points)
    if (opportunity.desired_platforms && creator.platforms) {
      const creatorPlatforms = creator.platforms.map((p: any) => p.platform)
      const matched = opportunity.desired_platforms.filter(p => creatorPlatforms.includes(p))
      if (matched.length > 0) {
        score += 15
        reasons.push(`Platform match: ${matched.join(', ')}`)
      }
    }

    // Engagement rate bonus (15 points)
    if (creator.avg_engagement_rate) {
      if (creator.avg_engagement_rate >= 5) {
        score += 15
        reasons.push(`High engagement: ${creator.avg_engagement_rate}%`)
      } else if (creator.avg_engagement_rate >= 3) {
        score += 10
        reasons.push(`Good engagement: ${creator.avg_engagement_rate}%`)
      } else {
        score += 5
      }
    }

    // Has contact info (10 points)
    if (creator.has_contact_info) {
      score += 10
      reasons.push('Has verified contact info')
    }

    // Follower tier fit (10 points)
    const followers = creator.max_followers
    if (opportunity.budget_min && opportunity.budget_max) {
      // Rough heuristic: $10-50 per 10K followers
      const idealMin = opportunity.budget_min * 200
      const idealMax = opportunity.budget_max * 200
      if (followers >= idealMin && followers <= idealMax) {
        score += 10
        reasons.push('Follower count fits budget range')
      }
    }

    return { creator, score, reasons }
  })

  // Sort by score descending and return top matches
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
