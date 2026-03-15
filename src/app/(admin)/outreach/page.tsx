'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CreatorOutreach } from '@/lib/types'

const STATUS_COLORS: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  sent: 'info', delivered: 'info', read: 'warning', replied_yes: 'success', replied_no: 'danger', no_reply: 'default',
}

export default function OutreachPage() {
  const [outreach, setOutreach] = useState<CreatorOutreach[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/outreach').then(r => r.json()).then(d => { setOutreach(d.outreach || []); setLoading(false) })
  }, [])

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/outreach/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const refreshed = await fetch('/api/outreach').then(r => r.json())
    setOutreach(refreshed.outreach || [])
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>

  // Stats
  const total = outreach.length
  const replied = outreach.filter(o => o.status.startsWith('replied')).length
  const yeses = outreach.filter(o => o.status === 'replied_yes').length

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Creator Outreach</h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold">{total}</p><p className="text-sm text-gray-500">Total Sent</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold">{replied}</p><p className="text-sm text-gray-500">Replied</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold">{yeses}</p><p className="text-sm text-gray-500">Said YES</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold">{total > 0 ? ((replied / total) * 100).toFixed(1) : 0}%</p><p className="text-sm text-gray-500">Reply Rate</p></CardContent></Card>
      </div>

      <div className="space-y-3">
        {outreach.map(o => (
          <Card key={o.id}>
            <CardContent className="py-3 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">{(o as any).creator?.display_name || 'Unknown'}</p>
                  <Badge variant={STATUS_COLORS[o.status]}>{o.status.replace('_', ' ')}</Badge>
                  <span className="text-xs text-gray-400">{o.channel}</span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{o.message}</p>
              </div>
              {o.status === 'sent' && (
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => updateStatus(o.id, 'replied_yes')}>YES</Button>
                  <Button size="sm" variant="ghost" onClick={() => updateStatus(o.id, 'replied_no')}>NO</Button>
                  <Button size="sm" variant="ghost" onClick={() => updateStatus(o.id, 'no_reply')}>No Reply</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {outreach.length === 0 && <p className="text-gray-500 text-center py-8">No outreach messages yet.</p>}
      </div>
    </div>
  )
}
