import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../../lib/api'

const SECTION_META: Record<string, { label: string; fields: string[] }> = {
  heading: { label: 'Edit heading', fields: ['name', 'title', 'email', 'phone', 'location'] },
  summary: { label: 'Edit summary', fields: ['summary'] },
  skills: { label: 'Edit skills', fields: ['skills'] },
  experience: { label: 'Edit job details', fields: ['title', 'company', 'city', 'province', 'start_date', 'end_date'] },
  education: { label: 'Edit education', fields: ['degree', 'school', 'city', 'year'] },
  certifications: { label: 'Edit certifications', fields: ['certifications'] },
  languages: { label: 'Edit languages', fields: ['languages'] },
  websites: { label: 'Edit websites', fields: ['websites'] },
}

export default function ResumeEdit() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const section = searchParams.get('section') || 'heading'
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: resume } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => api.get(`/resumes/${id}`).then((r) => r.data),
  })

  const profile = resume?.candidate_profile || {}
  const [form, setForm] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!resume) return
    if (section === 'heading') {
      setForm({ name: profile.name || '', title: profile.title || '', email: profile.email || '', phone: profile.phone || '', location: profile.location || '' })
    } else if (section === 'summary') {
      setForm({ summary: profile.summary || '' })
    } else if (section === 'skills') {
      setForm({ skills: (profile.skills || []).join(', ') })
    } else if (section === 'certifications') {
      setForm({ certifications: (profile.certifications || []).join('\n') })
    } else if (section === 'languages') {
      setForm({ languages: (profile.languages || []).join(', ') })
    } else if (section === 'websites') {
      setForm({ websites: (profile.websites || []).join('\n') })
    } else if (section === 'experience') {
      const exp = (profile.experience || [])[0] || {}
      setForm({ title: exp.title || '', company: exp.company || '', city: exp.city || '', province: exp.province || '', start_month: exp.start_month || '', start_year: exp.start_year || '', end_month: exp.end_month || '', end_year: exp.end_year || '', current: exp.current ? 'true' : '' })
    } else if (section === 'education') {
      const edu = (profile.education || [])[0] || {}
      setForm({ degree: edu.degree || '', school: edu.school || '', city: edu.city || '', year: edu.year || '' })
    }
  }, [resume, section])

  const save = useMutation({
    mutationFn: async () => {
      let updatedProfile = { ...profile }
      if (section === 'heading') {
        updatedProfile = { ...updatedProfile, name: form.name, title: form.title, email: form.email, phone: form.phone, location: form.location }
      } else if (section === 'summary') {
        updatedProfile.summary = form.summary
      } else if (section === 'skills') {
        updatedProfile.skills = form.skills.split(',').map((s) => s.trim()).filter(Boolean)
      } else if (section === 'certifications') {
        updatedProfile.certifications = form.certifications.split('\n').map((s) => s.trim()).filter(Boolean)
      } else if (section === 'languages') {
        updatedProfile.languages = form.languages.split(',').map((s) => s.trim()).filter(Boolean)
      } else if (section === 'websites') {
        updatedProfile.websites = form.websites.split('\n').map((s) => s.trim()).filter(Boolean)
      } else if (section === 'experience') {
        const existing = [...(profile.experience || [])]
        existing[0] = { ...existing[0], title: form.title, company: form.company, city: form.city, province: form.province, start_month: form.start_month, start_year: form.start_year, end_month: form.end_month, end_year: form.end_year, current: form.current === 'true' }
        updatedProfile.experience = existing
      } else if (section === 'education') {
        const existing = [...(profile.education || [])]
        existing[0] = { ...existing[0], degree: form.degree, school: form.school, city: form.city, year: form.year }
        updatedProfile.education = existing
      }
      await api.patch(`/resumes/${id}`, { candidate_profile: updatedProfile })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resume', id] })
      navigate(`/dashboard/resumes/${id}`)
    },
  })

  const update = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }))
  const meta = SECTION_META[section] || { label: 'Edit', fields: [] }

  return (
    <div className="-mx-6 -my-8 min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-5">
        <h1 className="text-2xl font-bold text-gray-900">{meta.label}</h1>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left - Form Fields */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-xl space-y-5">
            {section === 'heading' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name" value={form.name} onChange={(v) => update('name', v)} />
                  <Field label="Title" value={form.title} onChange={(v) => update('title', v)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Email" value={form.email} onChange={(v) => update('email', v)} />
                  <Field label="Phone" value={form.phone} onChange={(v) => update('phone', v)} />
                </div>
                <Field label="Location" value={form.location} onChange={(v) => update('location', v)} />
              </>
            )}

            {section === 'summary' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Professional Summary</label>
                <textarea value={form.summary} onChange={(e) => update('summary', e.target.value)} rows={8} className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>
            )}

            {section === 'skills' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
                <textarea value={form.skills} onChange={(e) => update('skills', e.target.value)} rows={5} className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Java, Python, React, AWS..." />
              </div>
            )}

            {section === 'experience' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Job Title" value={form.title} onChange={(v) => update('title', v)} />
                  <Field label="Employer" value={form.company} onChange={(v) => update('company', v)} check />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="City" value={form.city} onChange={(v) => update('city', v)} check />
                  <Field label="Province" value={form.province} onChange={(v) => update('province', v)} check />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <div className="flex gap-2">
                      <select value={form.start_month} onChange={(e) => update('start_month', e.target.value)} className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="">Month</option>
                        {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input value={form.start_year} onChange={(e) => update('start_year', e.target.value)} placeholder="Year" className="w-24 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <div className="flex gap-2">
                      <select value={form.end_month} onChange={(e) => update('end_month', e.target.value)} className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="">Month</option>
                        {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input value={form.end_year} onChange={(e) => update('end_year', e.target.value)} placeholder="Year" className="w-24 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" checked={form.current === 'true'} onChange={(e) => update('current', e.target.checked ? 'true' : '')} className="rounded border-gray-300" />
                  I currently work here
                </label>
              </>
            )}

            {section === 'education' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Degree" value={form.degree} onChange={(v) => update('degree', v)} />
                  <Field label="School" value={form.school} onChange={(v) => update('school', v)} check />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="City" value={form.city} onChange={(v) => update('city', v)} />
                  <Field label="Year" value={form.year} onChange={(v) => update('year', v)} />
                </div>
              </>
            )}

            {section === 'certifications' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Certifications (one per line)</label>
                <textarea value={form.certifications} onChange={(e) => update('certifications', e.target.value)} rows={5} className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>
            )}

            {section === 'languages' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Languages (comma separated)</label>
                <input value={form.languages} onChange={(e) => update('languages', e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="English, Hindi, Bengali..." />
              </div>
            )}

            {section === 'websites' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Websites & Profiles (one per line)</label>
                <textarea value={form.websites} onChange={(e) => update('websites', e.target.value)} rows={4} className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="https://linkedin.com/in/yourname&#10;https://github.com/yourname" />
              </div>
            )}
          </div>
        </div>

        {/* Right - Live Resume Preview */}
        <div className="w-[380px] bg-gray-100 border-l border-gray-200 overflow-y-auto p-4 flex-shrink-0">
          <div className="bg-white shadow rounded-sm text-[8px] leading-tight">
            {/* Mini preview header */}
            <div className="flex">
              <div className="w-24 p-2 bg-slate-700 text-white">
                <div className="w-12 h-12 bg-white/20 rounded mx-auto mb-1"></div>
                <p className="truncate">{form.location || profile.location || ''}</p>
                <p className="truncate">{form.phone || profile.phone || ''}</p>
                <p className="truncate">{form.email || profile.email || ''}</p>
              </div>
              <div className="flex-1 p-2">
                <p className="font-bold text-sm text-gray-900">{form.name || profile.name || 'Your Name'}</p>
                <div className="border-b border-slate-700 my-1"></div>
                <p className="font-bold uppercase text-[7px] text-gray-700">EXPERIENCE</p>
                {(profile.experience || []).slice(0, 2).map((exp: { title: string; company: string; duration: string; bullets: string[] }, i: number) => (
                  <div key={i} className="mt-0.5">
                    <p className="font-semibold">{section === 'experience' && i === 0 ? form.title || exp.title : exp.title}</p>
                    <p className="text-gray-500">{section === 'experience' && i === 0 ? form.company || exp.company : exp.company}</p>
                    {exp.bullets && <ul className="list-disc list-inside text-gray-500">{exp.bullets.slice(0, 2).map((b, j) => <li key={j} className="truncate">{b}</li>)}</ul>}
                  </div>
                ))}
              </div>
            </div>
            {/* Mini preview body */}
            <div className="flex">
              <div className="w-24 p-2 space-y-1">
                <p className="font-bold uppercase text-[7px]" style={{ color: '#1e3a5f' }}>SUMMARY</p>
                <p className="text-gray-500 line-clamp-4">{section === 'summary' ? form.summary : profile.summary || ''}</p>
                <p className="font-bold uppercase text-[7px] mt-1" style={{ color: '#1e3a5f' }}>SKILLS</p>
                <p className="text-gray-500">{(section === 'skills' ? form.skills : (profile.skills || []).join(', ')) || ''}</p>
              </div>
              <div className="flex-1 p-2">
                {(profile.experience || []).slice(2).map((exp: { title: string; company: string }, i: number) => (
                  <div key={i} className="mb-1">
                    <p className="font-semibold">{exp.title}</p>
                    <p className="text-gray-500">{exp.company}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => navigate(`/dashboard/resumes/${id}`)} className="w-full mt-3 text-center text-xs text-indigo-600 font-medium hover:underline">
            Change template
          </button>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-white border-t border-gray-200 px-8 py-4 flex items-center justify-between">
        <button onClick={() => navigate(`/dashboard/resumes/${id}`)} className="flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-700">
          ← Back
        </button>
        <button onClick={() => save.mutate()} disabled={save.isPending} className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg transition disabled:opacity-50">
          {save.isPending ? 'Saving...' : 'Update'}
        </button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, check }: { label: string; value: string; onChange: (v: string) => void; check?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-8" />
        {check && value && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">✓</span>}
      </div>
    </div>
  )
}
