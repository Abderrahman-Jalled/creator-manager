'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Users, Briefcase, Handshake, DollarSign, TrendingUp, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Active Creators', value: stats?.creators?.active || 0, icon: Users, color: 'bg-blue-100 text-blue-600' },
          { label: 'Active Opportunities', value: stats?.opportunities?.active || 0, icon: Briefcase, color: 'bg-purple-100 text-purple-600' },
          { label: 'Total Deals', value: stats?.deals?.total || 0, icon: Handshake, color: 'bg-green-100 text-green-600' },
          { label: 'Revenue (Commission)', value: `$${(stats?.revenue?.total || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Deal Pipeline Summary */}
      <Card className="mb-8">
        <CardContent className="py-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Deal Pipeline</h2>
            <Link href="/deals" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="flex gap-2">
            {['identified', 'pitched', 'brand_replied', 'negotiating', 'closed_won', 'paid'].map(stage => (
              <div key={stage} className="flex-1 bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{stats?.deals?.byStatus?.[stage] || 0}</p>
                <p className="text-xs text-gray-500 capitalize">{stage.replace('_', ' ')}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Deals */}
      <Card>
        <CardContent className="py-5">
          <h2 className="font-semibold text-gray-900 mb-4">Recent Activity</h2>
          {stats?.recentDeals?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentDeals.slice(0, 5).map((deal: any) => (
                <div key={deal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{deal.creator?.display_name} x {deal.opportunity?.brand_name}</p>
                    <p className="text-sm text-gray-500 capitalize">{deal.status.replace('_', ' ')}</p>
                  </div>
                  {deal.deal_amount && <p className="font-semibold text-green-600">${deal.deal_amount.toLocaleString()}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No deals yet. Start by adding opportunities and matching creators.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
