export interface Creator {
  id: string
  display_name: string
  username: string | null
  bio: string | null
  profile_pic_url: string | null
  country: string | null
  country_name: string | null
  city: string | null
  languages: string[] | null
  primary_niche: string | null
  secondary_niches: string[] | null
  email: string | null
  whatsapp: string | null
  phone: string | null
  platforms: PlatformPresence[]
  total_followers: number
  max_followers: number
  primary_platform: string | null
  avg_engagement_rate: number | null
  is_active_in_p2: boolean
  p2_onboarded_at: string | null
  p2_onboarding_channel: string | null
}

export interface PlatformPresence {
  platform: string
  username: string
  url: string
  followers: number
  engagement_rate: number | null
  avg_likes: number | null
  avg_comments: number | null
  avg_views: number | null
  last_updated: string
}

export interface Opportunity {
  id: string
  brand_name: string
  brand_website: string | null
  brand_contact_email: string | null
  brand_contact_name: string | null
  brand_industry: string | null
  brand_country: string | null
  title: string | null
  description: string | null
  budget_range: string | null
  budget_min: number | null
  budget_max: number | null
  desired_platforms: string[] | null
  desired_niches: string[] | null
  desired_countries: string[] | null
  desired_follower_min: number | null
  desired_follower_max: number | null
  source: string | null
  source_url: string | null
  status: 'active' | 'filled' | 'expired' | 'paused'
  created_at: string
  expires_at: string | null
}

export interface Deal {
  id: string
  opportunity_id: string
  creator_id: string
  status: 'identified' | 'pitched' | 'brand_replied' | 'negotiating' | 'closed_won' | 'closed_lost' | 'no_reply' | 'paid'
  pitch_message: string | null
  pitch_sent_at: string | null
  pitch_channel: string | null
  followup_count: number
  last_followup_at: string | null
  deal_amount: number | null
  our_commission: number | null
  commission_paid: boolean
  brand_response: string | null
  brand_responded_at: string | null
  created_at: string
  updated_at: string
  // Joined fields
  opportunity?: Opportunity
  creator?: Creator
}

export interface CreatorOutreach {
  id: string
  creator_id: string
  channel: string
  message: string
  status: 'sent' | 'delivered' | 'read' | 'replied_yes' | 'replied_no' | 'no_reply'
  opportunity_id: string | null
  sent_at: string
  responded_at: string | null
  creator?: Creator
}

export type DealStage = Deal['status']

export const DEAL_STAGES: DealStage[] = ['identified', 'pitched', 'brand_replied', 'negotiating', 'closed_won', 'paid', 'closed_lost', 'no_reply']

export const STAGE_LABELS: Record<DealStage, string> = {
  identified: 'Identified',
  pitched: 'Pitched',
  brand_replied: 'Brand Replied',
  negotiating: 'Negotiating',
  closed_won: 'Deal Closed',
  paid: 'Paid',
  closed_lost: 'Lost',
  no_reply: 'No Reply',
}

export const STAGE_COLORS: Record<DealStage, string> = {
  identified: 'bg-gray-100 text-gray-800',
  pitched: 'bg-blue-100 text-blue-800',
  brand_replied: 'bg-purple-100 text-purple-800',
  negotiating: 'bg-yellow-100 text-yellow-800',
  closed_won: 'bg-green-100 text-green-800',
  paid: 'bg-emerald-100 text-emerald-800',
  closed_lost: 'bg-red-100 text-red-800',
  no_reply: 'bg-gray-100 text-gray-500',
}
