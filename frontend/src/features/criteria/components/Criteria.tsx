import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../../lib/api'

interface Criteria {
  id: number
  title: string
  keywords: string[] | null
  location: string | null
  remote_preference: string | null
  salary_min: number | null
  salary_max: number | null
  exclusions: string[] | null
  is_active: boolean
  created_at: string
}

const REMOTE_OPTIONS = [
  { value: 'remote', label: 'Remote', icon: '🏠' },
  { value: 'hybrid', label: 'Hybrid', icon: '🔄' },
  { value: 'onsite', label: 'On-site', icon: '🏢' },
  { value: 'any', label: 'Any', icon: '✨' },
]

export default function Criteria() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ title: '', keywords: '', location: '', remote_preference: 'any', salary_min: '', salary_max: '', exclusions: '' })

  const { data: criteria = [], isLoading } = useQuery({
    queryKey: ['criteria'],
    queryFn: () => api.get('/job-criteria').then((r) => Array.isArray(r.data) ? r.data as Criteria[] : []),
  })

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => editId ? api.put(`/job-criteria/${editId}`, data) : api.post('/job-criteria', data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['criteria'] }); resetForm() },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/job-criteria/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['criteria'] }),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => api.put(`/job-criteria/${id}`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['criteria'] }),
  })

  const resetForm = () => { setShowForm(false); setEditId(null); setForm({ title: '', keywords: '', location: '', remote_preference: 'any', salary_min: '', salary_max: '', exclusions: '' }) }

  const startEdit = (c: Criteria) => {
    setEditId(c.id)
    setForm({ title: c.title, keywords: (c.keywords || []).join(', '), location: c.location || '', remote_preference: c.remote_preference || 'any', salary_min: c.salary_min?.toString() || '', salary_max: c.salary_max?.toString() || '', exclusions: (c.exclusions || []).join(', ') })
    setShowForm(true)
  }

  const handleSubmit = () => {
    createMutation.mutate({
      title: form.title,
      keywords: form.keywords ? form.keywords.split(',').map((s) => s.trim()).filter(Boolean) : null,
      location: form.location || null,
      remote_preference: form.remote_preference,
      salary_min: form.salary_min ? parseInt(form.salary_min) : null,
      salary_max: form.salary_max ? parseInt(form.salary_max) : null,
      exclusions: form.exclusions ? form.exclusions.split(',').map((s) => s.trim()).filter(Boolean) : null,
    })
  }

  if (isLoading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Search Criteria</h1>
          <p className="text-sm text-gray-500 mt-1">Define what jobs CareerPilot should find for you each night.</p>
        </div>
        {!showForm && <button onClick={() => setShowForm(true)} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition shadow-sm">+ New Criteria</button>}
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">{editId ? 'Edit Criteria' : 'New Search Criteria'}</h2>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Job Title / Role *</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Senior Software Engineer" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Keywords</label>
              <input value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="React, Node.js, AWS, Python (comma-separated)" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              {form.keywords && (
                <div className="flex flex-wrap gap-1.5 mt-2">{form.keywords.split(',').map((k) => k.trim()).filter(Boolean).map((k, i) => <span key={i} className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-100">{k}</span>)}</div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. San Francisco, CA" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Work Style</label>
                <div className="grid grid-cols-4 gap-2">
                  {REMOTE_OPTIONS.map((opt) => (
                    <button key={opt.value} onClick={() => setForm({ ...form, remote_preference: opt.value })} className={`py-2.5 rounded-lg text-xs font-medium border transition-all text-center ${form.remote_preference === opt.value ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                      <span className="block text-base mb-0.5">{opt.icon}</span>{opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Salary Range (Annual)</label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: e.target.value })} placeholder="80,000" className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                </div>
                <span className="text-gray-400">—</span>
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: e.target.value })} placeholder="150,000" className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Exclude (companies or keywords to skip)</label>
              <input value={form.exclusions} onChange={(e) => setForm({ ...form, exclusions: e.target.value })} placeholder="e.g. Staffing agencies, Contract roles (comma-separated)" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={resetForm} className="px-5 py-2.5 rounded-xl font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleSubmit} disabled={!form.title || createMutation.isPending} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition disabled:opacity-50 shadow-sm">
                {createMutation.isPending ? 'Saving...' : editId ? 'Update Criteria' : 'Create Criteria'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Criteria List */}
      {criteria.length === 0 && !showForm ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <span className="text-5xl block mb-4">🎯</span>
          <h3 className="text-lg font-semibold text-gray-900">No search criteria yet</h3>
          <p className="text-gray-500 mt-2 text-sm max-w-md mx-auto">Create your first search criteria and CareerPilot will scan thousands of jobs every night to find your perfect match.</p>
          <button onClick={() => setShowForm(true)} className="mt-6 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition">+ Create First Criteria</button>
        </div>
      ) : (
        <div className="space-y-3">
          {criteria.map((c) => (
            <div key={c.id} className={`bg-white rounded-xl border p-5 transition-all ${c.is_active ? 'border-gray-200 shadow-sm' : 'border-gray-100 opacity-60'}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{c.title}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{c.is_active ? '● Active' : '○ Paused'}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                    {c.location && <span>📍 {c.location}</span>}
                    {c.remote_preference && <span>{REMOTE_OPTIONS.find((o) => o.value === c.remote_preference)?.icon} {c.remote_preference}</span>}
                    {(c.salary_min || c.salary_max) && <span>💰 ${c.salary_min?.toLocaleString() || '?'} – ${c.salary_max?.toLocaleString() || '?'}</span>}
                  </div>
                  {c.keywords && c.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">{c.keywords.map((k, i) => <span key={i} className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{k}</span>)}</div>
                  )}
                  {c.exclusions && c.exclusions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">{c.exclusions.map((e, i) => <span key={i} className="text-[11px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full">✕ {e}</span>)}</div>
                  )}
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <button onClick={() => toggleMutation.mutate({ id: c.id, is_active: !c.is_active })} className={`p-2 rounded-lg transition ${c.is_active ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`} title={c.is_active ? 'Pause' : 'Activate'}>
                    {c.is_active ? '⏸' : '▶️'}
                  </button>
                  <button onClick={() => startEdit(c)} className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition" title="Edit">✏️</button>
                  <button onClick={() => { if (confirm('Delete this criteria?')) deleteMutation.mutate(c.id) }} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition" title="Delete">🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
