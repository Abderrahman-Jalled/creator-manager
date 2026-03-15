'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Deal, DEAL_STAGES, STAGE_LABELS, STAGE_COLORS } from '@/lib/types'
import { Send, MessageSquare } from 'lucide-react'

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [pitching, setPitching] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/deals').then(r => r.json()).then(d => { setDeals(d.deals || []); setLoading(false) })
  }, [])

  const handleGeneratePitch = async (dealId: string) => {
    setPitching(dealId)
    try {
      const res = await fetch('/api/deals/pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deal_id: dealId }),
      })
      const data = await res.json()
      alert(`Pitch generated!\n\nSubject: ${data.pitch.subject}\n\n${data.pitch.body}`)
      // Refresh deals
      const refreshed = await fetch('/api/deals').then(r => r.json())
      setDeals(refreshed.deals || [])
    } catch {
      alert('Failed to generate pitch')
    } finally {
      setPitching(null)
    }
  }

  const handleSendPitch = async (dealId: string) => {
    if (!confirm('Send pitch email to brand?')) return
    setPitching(dealId)
    try {
      await fetch('/api/deals/pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deal_id: dealId, send: true }),
      })
      const refreshed = await fetch('/api/deals').then(r => r.json())
      setDeals(refreshed.deals || [])
    } catch {
      alert('Failed to send pitch')
    } finally {
      setPitching(null)
    }
  }

  const handleStatusUpdate = async (dealId: string, newStatus: string, extraData?: Record<string, unknown>) => {
    await fetch(`/api/deals/${dealId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, ...extraData }),
    })
    const refreshed = await fetch('/api/deals').then(r => r.json())
    setDeals(refreshed.deals || [])
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>

  // Group deals by stage for kanban
  const columns = DEAL_STAGES.filter(s => !['closed_lost', 'no_reply'].includes(s))

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Deal Pipeline</h1>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map(stage => {
          const stageDeals = deals.filter(d => d.status === stage)
          return (
            <div key={stage} className="min-w-[280px] flex-shrink-0">
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${STAGE_COLORS[stage]}`}>{STAGE_LABELS[stage]}</span>
                <span className="text-sm text-gray-500">{stageDeals.length}</span>
              </div>
              <div className="space-y-3">
                {stageDeals.map(deal => (
                  <Card key={deal.id} className="p-3">
                    <p className="font-medium text-sm text-gray-900">{deal.creator?.display_name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500">{deal.opportunity?.brand_name || 'Unknown brand'}</p>
                    {deal.deal_amount && <p className="text-sm font-semibold text-green-600 mt-1">${deal.deal_amount.toLocaleString()}</p>}
                    <div className="flex gap-1 mt-2">
                      {stage === 'identified' && (
                        <Button size="sm" variant="outline" onClick={() => handleGeneratePitch(deal.id)} loading={pitching === deal.id}>
                          <MessageSquare className="w-3 h-3 mr-1" /> Pitch
                        </Button>
                      )}
                      {stage === 'identified' && deal.pitch_message && (
                        <Button size="sm" onClick={() => handleSendPitch(deal.id)} loading={pitching === deal.id}>
                          <Send className="w-3 h-3 mr-1" /> Send
                        </Button>
                      )}
                      {stage === 'pitched' && (
                        <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(deal.id, 'brand_replied')}>
                          Brand Replied
                        </Button>
                      )}
                      {stage === 'brand_replied' && (
                        <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(deal.id, 'negotiating')}>
                          Negotiating
                        </Button>
                      )}
                      {stage === 'negotiating' && (
                        <Button size="sm" onClick={() => {
                          const amount = prompt('Deal amount ($):')
                          if (amount) handleStatusUpdate(deal.id, 'closed_won', { deal_amount: parseFloat(amount) })
                        }}>
                          Close Deal
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
                {stageDeals.length === 0 && <p className="text-xs text-gray-400 text-center py-4">No deals</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
