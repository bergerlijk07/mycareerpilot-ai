import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../../lib/api'

export default function ResumeReview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<Record<string, unknown>>({})

  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => api.get(`/resumes/${id}`).then((r) => r.data),
  })

  useEffect(() => { if (resume?.candidate_profile) setForm(resume.candidate_profile) }, [resume])

  const save = useMutation({
    mutationFn: () => api.patch(`/resumes/${id}`, { candidate_profile: form }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['resume', id] }); navigate(`/dashboard/resumes/${id}`) },
  })

  const update = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }))
  const f = form as Record<string, unknown>
  const experiences = Array.isArray(f.experience) ? f.experience as Record<string, unknown>[] : []
  const educations = Array.isArray(f.education) ? f.education as Record<string, unknown>[] : []

  const expCount = experiences.length
  const eduCount = educations.length
  const totalSteps = 3 + expCount + eduCount + 1

  const getStepLabel = () => {
    if (step === 0) return 'Personal Info'
    if (step === 1) return 'Summary'
    if (step === 2) return 'Skills'
    if (step < 3 + expCount) return `Experience ${step - 2} of ${expCount}`
    if (step < 3 + expCount + eduCount) return `Education ${step - 2 - expCount} of ${eduCount}`
    return 'Extras'
  }

  if (isLoading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>

  const expIndex = step - 3
  const eduIndex = step - 3 - expCount

  return (
    <div className="max-w-3xl mx-auto py-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-2xl font-bold text-gray-900">{getStepLabel()}</h1>
          <span className="text-sm text-gray-400 font-medium">{step + 1} / {totalSteps}</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500 ease-out" style={{ width: `${((step + 1) / totalSteps) * 100}%` }}></div>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 min-h-[340px]">
        {step === 0 && (
          <div className="space-y-5">
            <p className="text-gray-500 text-sm">Verify your personal details extracted from the resume.</p>
            <div className="grid grid-cols-2 gap-5">
              <Field label="Full Name" value={f.name as string || ''} onChange={(v) => update('name', v)} />
              <Field label="Job Title" value={f.title as string || ''} onChange={(v) => update('title', v)} />
              <Field label="Email" value={f.email as string || ''} onChange={(v) => update('email', v)} />
              <Field label="Phone" value={f.phone as string || ''} onChange={(v) => update('phone', v)} />
            </div>
            <Field label="Location" value={f.location as string || ''} onChange={(v) => update('location', v)} />
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="text-gray-500 text-sm mb-4">Edit your professional summary.</p>
            <textarea value={f.summary as string || ''} onChange={(e) => update('summary', e.target.value)} rows={8} className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="text-gray-500 text-sm mb-4">Edit your skills (comma-separated).</p>
            <textarea value={Array.isArray(f.skills) ? (f.skills as string[]).join(', ') : ''} onChange={(e) => update('skills', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} rows={6} className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
            {Array.isArray(f.skills) && (f.skills as string[]).length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">{(f.skills as string[]).map((s, i) => <span key={i} className="text-xs border border-indigo-200 text-indigo-700 px-3 py-1.5 rounded-full bg-indigo-50/50">{s}</span>)}</div>
            )}
          </div>
        )}

        {step >= 3 && step < 3 + expCount && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <p className="text-gray-500 text-sm">Edit this position.</p>
              <button onClick={() => { update('experience', experiences.filter((_, j) => j !== expIndex)); if (expCount <= 1) setStep(step - 1) }} className="text-sm text-red-500 hover:text-red-700 font-medium">✕ Remove</button>
            </div>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <Field label="Job Title" value={experiences[expIndex]?.title as string || ''} onChange={(v) => { const arr = [...experiences]; arr[expIndex] = { ...arr[expIndex], title: v }; update('experience', arr) }} />
                <Field label="Company" value={experiences[expIndex]?.company as string || ''} onChange={(v) => { const arr = [...experiences]; arr[expIndex] = { ...arr[expIndex], company: v }; update('experience', arr) }} />
                <Field label="Duration" value={experiences[expIndex]?.duration as string || ''} onChange={(v) => { const arr = [...experiences]; arr[expIndex] = { ...arr[expIndex], duration: v }; update('experience', arr) }} />
                <Field label="City" value={experiences[expIndex]?.city as string || ''} onChange={(v) => { const arr = [...experiences]; arr[expIndex] = { ...arr[expIndex], city: v }; update('experience', arr) }} />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-2">Key Achievements (one per line)</label>
                <textarea value={((experiences[expIndex]?.bullets as string[]) || []).join('\n')} onChange={(e) => { const arr = [...experiences]; arr[expIndex] = { ...arr[expIndex], bullets: e.target.value.split('\n').filter(Boolean) }; update('experience', arr) }} rows={8} className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
              </div>
            </div>
            {expIndex === expCount - 1 && (
              <button onClick={() => update('experience', [...experiences, { title: '', company: '', duration: '', city: '', bullets: [] }])} className="mt-5 text-sm text-indigo-600 font-medium hover:text-indigo-700">+ Add another position</button>
            )}
          </div>
        )}

        {step >= 3 + expCount && step < 3 + expCount + eduCount && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <p className="text-gray-500 text-sm">Edit this education entry.</p>
              <button onClick={() => { update('education', educations.filter((_, j) => j !== eduIndex)); if (eduCount <= 1) setStep(step - 1) }} className="text-sm text-red-500 hover:text-red-700 font-medium">✕ Remove</button>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <Field label="Degree" value={educations[eduIndex]?.degree as string || ''} onChange={(v) => { const arr = [...educations]; arr[eduIndex] = { ...arr[eduIndex], degree: v }; update('education', arr) }} />
              <Field label="School" value={educations[eduIndex]?.school as string || ''} onChange={(v) => { const arr = [...educations]; arr[eduIndex] = { ...arr[eduIndex], school: v }; update('education', arr) }} />
              <Field label="Year" value={educations[eduIndex]?.year as string || ''} onChange={(v) => { const arr = [...educations]; arr[eduIndex] = { ...arr[eduIndex], year: v }; update('education', arr) }} />
              <Field label="City" value={educations[eduIndex]?.city as string || ''} onChange={(v) => { const arr = [...educations]; arr[eduIndex] = { ...arr[eduIndex], city: v }; update('education', arr) }} />
            </div>
            {eduIndex === eduCount - 1 && (
              <button onClick={() => update('education', [...educations, { degree: '', school: '', year: '', city: '' }])} className="mt-5 text-sm text-indigo-600 font-medium hover:text-indigo-700">+ Add another education</button>
            )}
          </div>
        )}

        {step === 3 + expCount + eduCount && (
          <div className="space-y-6">
            <p className="text-gray-500 text-sm">Add any additional details.</p>
            <div>
              <label className="block text-sm text-gray-500 mb-2">Certifications (one per line)</label>
              <textarea value={Array.isArray(f.certifications) ? (f.certifications as string[]).join('\n') : ''} onChange={(e) => update('certifications', e.target.value.split('\n').filter(Boolean))} rows={3} className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-2">Languages (comma-separated)</label>
              <input value={Array.isArray(f.languages) ? (f.languages as string[]).join(', ') : ''} onChange={(e) => update('languages', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} className="w-full border border-gray-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-2">Websites & Profiles (one per line)</label>
              <textarea value={Array.isArray(f.websites) ? (f.websites as string[]).join('\n') : ''} onChange={(e) => update('websites', e.target.value.split('\n').filter(Boolean))} rows={3} className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-8">
        <button onClick={() => step === 0 ? navigate('/dashboard/resumes') : setStep(step - 1)} className="px-6 py-3 rounded-xl font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 transition">
          ← {step === 0 ? 'Cancel' : 'Back'}
        </button>
        {step < totalSteps - 1 ? (
          <button onClick={() => setStep(step + 1)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            Continue →
          </button>
        ) : (
          <button onClick={() => save.mutate()} disabled={save.isPending} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:opacity-50">
            {save.isPending ? 'Saving...' : 'Save & View Resume →'}
          </button>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-sm text-gray-500 mb-2">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full border border-gray-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
    </div>
  )
}
