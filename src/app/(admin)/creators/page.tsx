'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Creator } from '@/lib/types'
import { Users } from 'lucide-react'

function formatFollowers(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
  return count.toString()
}

export default function CreatorsPage() {
  const [creators, setCreators] = useState<Creator[]>([])
  const [total, setTotal] = useState(0)
  const [activeOnly, setActiveOnly] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/creators?active=${activeOnly}`).then(r => r.json()).then(d => {
      setCreators(d.creators || [])
      setTotal(d.total || 0)
      setLoading(false)
    })
  }, [activeOnly])

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Creators ({total})</h1>
        <div className="flex gap-2">
          <Button variant={!activeOnly ? 'primary' : 'outline'} size="sm" onClick={() => setActiveOnly(false)}>All</Button>
          <Button variant={activeOnly ? 'primary' : 'outline'} size="sm" onClick={() => setActiveOnly(true)}>Active in P2</Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="grid gap-3">
          {creators.map(creator => (
            <Card key={creator.id}>
              <CardContent className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold">
                    {creator.display_name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{creator.display_name}</p>
                      {creator.is_active_in_p2 && <Badge variant="success">Active</Badge>}
                    </div>
                    <p className="text-sm text-gray-500">
                      {creator.country_name} | {creator.primary_niche} | {formatFollowers(creator.max_followers)} followers
                    </p>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {creator.email && <span className="text-green-600">Has email</span>}
                  {!creator.email && <span className="text-gray-400">No email</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
