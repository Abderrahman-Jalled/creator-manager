'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Zap } from 'lucide-react'
import { Opportunity } from '@/lib/types'

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ brand_name: '', brand_website: '', brand_contact_email: '', brand_contact_name: '', brand_industry: '', brand_country: '', title: '', description: '', budget_range: '', budget_min: '', budget_max: '', desired_platforms: '', desired_niches: '', desired_countries: '' })

  useEffect(() => {
    fetch('/api/opportunities').then(r => r.json()).then(d => { setOpportunities(d.opportunities || []); setLoading(false) })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        budget_min: form.budget_min ? parseInt(form.budget_min) : null,
        budget_max: form.budget_max ? parseInt(form.budget_max) : null,
        desired_platforms: form.desired_platforms ? form.desired_platforms.split(',').map(s => s.trim()) : null,
        desired_niches: form.desired_niches ? form.desired_niches.split(',').map(s => s.trim()) : null,
        desired_countries: form.desired_countries ? form.desired_countries.split(',').map(s => s.trim()) : null,
      }),
    })
    if (res.ok) {
      const opp = await res.json()
      setOpportunities([opp, ...opportunities])
      setShowForm(false)
      setForm({ brand_name: '', brand_website: '', brand_contact_email: '', brand_contact_name: '', brand_industry: '', brand_country: '', title: '', description: '', budget_range: '', budget_min: '', budget_max: '', desired_platforms: '', desired_niches: '', desired_countries: '' })
    }
  }

  const handleMatch = async (oppId: string) => {
    const res = await fetch('/api/deals/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunity_id: oppId }),
    })
    const data = await res.json()
    alert(`Found ${data.matches?.length || 0} matching creators. Top match: ${data.matches?.[0]?.creator?.display_name || 'None'} (score: ${data.matches?.[0]?.score || 0})`)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Opportunities</h1>
        <Button onClick={() => setShowForm(!showForm)}><Plus className="w-4 h-4 mr-1.5" /> Add Opportunity</Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardContent className="py-5">
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              {Object.entries({ brand_name: 'Brand Name *', brand_website: 'Brand Website', brand_contact_email: 'Contact Email', brand_contact_name: 'Contact Name', brand_industry: 'Industry', brand_country: 'Country Code', title: 'Opportunity Title', description: 'Description', budget_range: 'Budget Range (text)', budget_min: 'Budget Min ($)', budget_max: 'Budget Max ($)', desired_platforms: 'Platforms (comma-sep)', desired_niches: 'Niches (comma-sep)', desired_countries: 'Countries (comma-sep)' }).map(([key, label]) => (
                <div key={key} className={key === 'description' ? 'col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  {key === 'description' ? (
                    <textarea value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={2} />
                  ) : (
                    <input value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required={label.includes('*')} />
                  )}
                </div>
              ))}
              <div className="col-span-2 flex gap-2">
                <Button type="submit">Create Opportunity</Button>
                <Button variant="outline" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {opportunities.map(opp => (
          <Card key={opp.id}>
            <CardContent className="py-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{opp.brand_name}</h3>
                    <Badge variant={opp.status === 'active' ? 'success' : 'default'}>{opp.status}</Badge>
                  </div>
                  {opp.title && <p className="text-sm text-gray-600 mt-0.5">{opp.title}</p>}
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    {opp.budget_range && <span>Budget: {opp.budget_range}</span>}
                    {opp.desired_niches && <span>Niches: {opp.desired_niches.join(', ')}</span>}
                    {opp.desired_countries && <span>Countries: {opp.desired_countries.join(', ')}</span>}
                    {opp.desired_platforms && <span>Platforms: {opp.desired_platforms.join(', ')}</span>}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleMatch(opp.id)}>
                  <Zap className="w-4 h-4 mr-1" /> Find Matches
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {opportunities.length === 0 && <p className="text-gray-500 text-center py-8">No opportunities yet. Add your first one above.</p>}
      </div>
    </div>
  )
}
