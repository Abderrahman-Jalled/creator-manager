'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { DollarSign, TrendingUp, Handshake } from 'lucide-react'

export default function RevenuePage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>

  const closedDeals = (stats?.deals?.byStatus?.closed_won || 0) + (stats?.deals?.byStatus?.paid || 0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Revenue</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="py-6 text-center">
            <DollarSign className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="text-3xl font-bold text-gray-900">${(stats?.revenue?.total || 0).toLocaleString()}</p>
            <p className="text-sm text-gray-500">Total Commission</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-6 text-center">
            <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-3xl font-bold text-gray-900">${(stats?.revenue?.dealValue || 0).toLocaleString()}</p>
            <p className="text-sm text-gray-500">Total Deal Value</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-6 text-center">
            <Handshake className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-3xl font-bold text-gray-900">{closedDeals}</p>
            <p className="text-sm text-gray-500">Closed Deals</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-5">
          <h2 className="font-semibold text-gray-900 mb-4">How Revenue Works</h2>
          <div className="space-y-3 text-sm text-gray-600">
            <p>1. We match creators with brand opportunities and send personalized pitches.</p>
            <p>2. When a brand responds positively, we facilitate the deal negotiation.</p>
            <p>3. We take <strong>10% commission</strong> on every successfully closed deal.</p>
            <p>4. Commission is tracked per deal and collected via invoice (Stripe integration coming soon).</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
