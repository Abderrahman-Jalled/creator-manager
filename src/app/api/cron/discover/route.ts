import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// This endpoint is called by Vercel cron to discover new opportunities
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.API_SECRET_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // YouTube Sponsor Scanner
    const sponsorResults = await scanYouTubeSponsors()

    return NextResponse.json({
      success: true,
      youtube_sponsors: sponsorResults,
    })
  } catch (error) {
    console.error('Discovery cron error:', error)
    return NextResponse.json({ error: 'Discovery failed' }, { status: 500 })
  }
}

async function scanYouTubeSponsors(): Promise<number> {
  if (!process.env.YOUTUBE_API_KEY) return 0

  const MENA_COUNTRIES = ['TN', 'MA', 'EG', 'NG', 'AE', 'SA']
  const sponsorKeywords = ['sponsored', '#ad', 'paid partnership', 'brand deal']

  let discovered = 0

  for (const country of MENA_COUNTRIES.slice(0, 2)) {
    for (const keyword of sponsorKeywords.slice(0, 2)) {
      try {
        const url = new URL('https://www.googleapis.com/youtube/v3/search')
        url.searchParams.set('key', process.env.YOUTUBE_API_KEY!)
        url.searchParams.set('part', 'snippet')
        url.searchParams.set('type', 'video')
        url.searchParams.set('regionCode', country)
        url.searchParams.set('q', keyword)
        url.searchParams.set('maxResults', '10')
        url.searchParams.set('publishedAfter', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

        const res = await fetch(url.toString())
        if (!res.ok) continue

        const data = await res.json()

        for (const item of data.items || []) {
          const description = item.snippet.description || ''
          const title = item.snippet.title || ''

          // Try to extract brand name from description
          const brandMatch = description.match(/(?:sponsored by|in partnership with|paid partnership with|brought to you by)\s+([^.\n,]+)/i)
          if (brandMatch) {
            const brandName = brandMatch[1].trim()

            // Check if opportunity already exists
            const { data: existing } = await supabaseAdmin
              .from('p2_opportunities')
              .select('id')
              .eq('brand_name', brandName)
              .single()

            if (!existing) {
              await supabaseAdmin.from('p2_opportunities').insert({
                brand_name: brandName,
                brand_country: country,
                title: `Sponsorship opportunity with ${brandName}`,
                description: `Found via YouTube sponsored content: "${title}"`,
                source: 'scraped_youtube',
                source_url: `https://youtube.com/watch?v=${item.id.videoId}`,
                desired_countries: [country],
                status: 'active',
              })
              discovered++
            }
          }
        }

        await new Promise(resolve => setTimeout(resolve, 500))
      } catch (err) {
        console.error(`Sponsor scan error for ${country}/${keyword}:`, err)
      }
    }
  }

  return discovered
}
