import Anthropic from '@anthropic-ai/sdk'
import { Creator, Opportunity } from '@/lib/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

function formatFollowers(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`
  return count.toString()
}

const SYSTEM_PROMPT = `You are an expert influencer marketing talent manager representing content creators in the MENA/Africa region. You write pitch emails to brands on behalf of your creators.

Write a concise, professional pitch email (under 150 words) to a brand contact, proposing a partnership with a specific creator.

The pitch must:
- Open with something specific about the brand (recent campaign, product launch, market expansion)
- Explain why this creator is a perfect fit (niche alignment, audience match, engagement quality)
- Include 2-3 specific stats (follower count, engagement rate, avg views)
- Mention the creator's content style and why it resonates with the brand's target audience
- Include a clear CTA (schedule a call, reply for media kit, etc.)
- Feel human and personal — NOT like a mass email template
- Be written from the perspective of a talent manager, not the creator themselves

Return ONLY the email body text. No subject line, no greeting prefix.`

export async function generatePitch(
  creator: Creator,
  opportunity: Opportunity,
): Promise<{ subject: string; body: string }> {
  const platformStats = creator.platforms?.map(p =>
    `${p.platform}: ${formatFollowers(p.followers)} followers${p.engagement_rate ? `, ${p.engagement_rate}% engagement` : ''}${p.avg_views ? `, ${formatFollowers(p.avg_views)} avg views` : ''}`
  ).join('\n') || 'N/A'

  const userPrompt = `Creator info:
- Name: ${creator.display_name} (@${creator.username})
- Location: ${creator.country_name}${creator.city ? `, ${creator.city}` : ''}
- Niche: ${creator.primary_niche}${creator.secondary_niches?.length ? ` (also: ${creator.secondary_niches.join(', ')})` : ''}
- Languages: ${creator.languages?.join(', ') || 'N/A'}
- Bio: ${creator.bio || 'N/A'}
- Platform stats:
${platformStats}

Brand info:
- Brand: ${opportunity.brand_name}
- Industry: ${opportunity.brand_industry || 'N/A'}
- Website: ${opportunity.brand_website || 'N/A'}
- Country: ${opportunity.brand_country || 'N/A'}

Opportunity:
- Title: ${opportunity.title || 'General partnership'}
- Description: ${opportunity.description || 'N/A'}
- Budget: ${opportunity.budget_range || 'N/A'}
- Desired platforms: ${opportunity.desired_platforms?.join(', ') || 'Any'}
- Desired niches: ${opportunity.desired_niches?.join(', ') || 'Any'}`

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const body = response.content[0].type === 'text' ? response.content[0].text : ''

  // Generate subject line
  const subjectResponse = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 100,
    system: 'Generate a short, compelling email subject line (under 60 characters) for an influencer partnership pitch email. Return ONLY the subject line text.',
    messages: [{ role: 'user', content: `Brand: ${opportunity.brand_name}, Creator: ${creator.display_name}, Niche: ${creator.primary_niche}, Context: ${opportunity.title || 'partnership'}` }],
  })

  const subject = subjectResponse.content[0].type === 'text' ? subjectResponse.content[0].text.trim() : `Partnership: ${creator.display_name} x ${opportunity.brand_name}`

  return { subject, body }
}

export async function generateCreatorOutreachMessage(
  creator: Creator,
  opportunity: Opportunity,
  channel: string,
): Promise<string> {
  const prompt = `Generate a short, friendly outreach message to a content creator asking if they want to be pitched for a brand deal.

Channel: ${channel} (adjust length and tone accordingly - DMs should be shorter)

Creator: ${creator.display_name} (@${creator.username})
Niche: ${creator.primary_niche}
Location: ${creator.country_name}

Brand opportunity: ${opportunity.brand_name} is looking for ${opportunity.desired_niches?.join(', ') || creator.primary_niche} creators in ${opportunity.desired_countries?.join(', ') || creator.country_name}${opportunity.budget_range ? ` (budget: ${opportunity.budget_range})` : ''}.

The message should:
- Reference their actual content niche
- Mention the specific brand and opportunity
- Explain we handle everything (outreach, negotiation)
- State we only take 10% if a deal closes, no upfront cost
- Ask them to reply YES if interested
- Feel personal, not automated

Return ONLY the message text.`

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}
