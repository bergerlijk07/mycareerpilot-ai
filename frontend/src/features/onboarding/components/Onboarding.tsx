import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../../lib/api'

interface SeedData {
  job_roles: { id: number; name: string; category: string }[]
  cities: { id: number; name: string; state: string | null; country: string }[]
  industries: { id: number; name: string }[]
  skills: { id: number; name: string; category: string }[]
}

const STEPS = [
  { title: 'What roles are you looking for?', subtitle: 'Select one or more job titles you\'re targeting' },
  { title: 'Which industries interest you?', subtitle: 'Pick the industries you\'d like to work in' },
  { title: 'Where do you want to work?', subtitle: 'Choose your preferred locations and work style' },
  { title: 'What\'s your salary expectation?', subtitle: 'Help us find roles within your range' },
  { title: 'What are your top skills?', subtitle: 'Select skills that define your expertise' },
  { title: 'Upload your resume', subtitle: 'Our AI will extract details and auto-fill your profile' },
]

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [form, setForm] = useState({
    job_roles: [] as string[],
    industries: [] as string[],
    experience_years: null as number | null,
    preferred_locations: [] as string[],
    remote_preference: 'any',
    salary_min: null as number | null,
    salary_max: null as number | null,
    salary_currency: 'USD',
    skills: [] as string[],
  })
  const [parsing, setParsing] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/onboarding/seed-data').then((r) => setSeedData(r.data))
  }, [])

  const toggleItem = (field: 'job_roles' | 'industries' | 'preferred_locations' | 'skills', value: string) => {
    setForm((f) => ({
      ...f,
      [field]: f[field].includes(value) ? f[field].filter((v) => v !== value) : [...f[field], value],
    }))
  }

  const goNext = () => { setDirection('next'); setStep((s) => Math.min(s + 1, STEPS.length - 1)) }
  const goPrev = () => { setDirection('prev'); setStep((s) => Math.max(s - 1, 0)) }

  const handleResumeUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setParsing(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await api.post('/onboarding/parse-resume', fd)
      setForm((f) => ({
        ...f,
        job_roles: data.job_roles?.length ? data.job_roles : f.job_roles,
        skills: data.skills?.length ? data.skills : f.skills,
        industries: data.industries?.length ? data.industries : f.industries,
        preferred_locations: data.locations?.length ? data.locations : f.preferred_locations,
        experience_years: data.experience_years ?? f.experience_years,
      }))
    } catch { /* ignore */ }
    setParsing(false)
  }, [])

  const handleComplete = async () => {
    await api.post('/onboarding/complete', form)
    navigate('/dashboard')
  }

  const handleSkip = () => navigate('/dashboard')

  if (!seedData) return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-white"><div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      {/* Top bar */}
      <div className="px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-indigo-600">CareerPilot AI</span>
        <button onClick={handleSkip} className="text-sm text-gray-400 hover:text-gray-600 transition">Skip for now →</button>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-4">
        {STEPS.map((_, i) => (
          <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-indigo-600' : i < step ? 'w-4 bg-indigo-300' : 'w-4 bg-gray-200'}`}></div>
        ))}
      </div>

      {/* Carousel container */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-xl">
          {/* Slide header */}
          <div className={`text-center mb-8 transition-all duration-300 ${direction === 'next' ? 'animate-slideInRight' : 'animate-slideInLeft'}`} key={`header-${step}`}>
            <h2 className="text-3xl font-bold text-gray-900">{STEPS[step].title}</h2>
            <p className="mt-2 text-gray-500">{STEPS[step].subtitle}</p>
          </div>

          {/* Slide content */}
          <div className={`bg-white rounded-2xl shadow-lg p-8 min-h-[320px] transition-all duration-300 ${direction === 'next' ? 'animate-slideInRight' : 'animate-slideInLeft'}`} key={`content-${step}`}>

            {/* Step 0: Job Roles */}
            {step === 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto">
                  {seedData.job_roles.map((r) => (
                    <button key={r.id} onClick={() => toggleItem('job_roles', r.name)} className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${form.job_roles.includes(r.name) ? 'bg-indigo-600 text-white border-indigo-600 scale-105' : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}>{r.name}</button>
                  ))}
                </div>
                <div className="flex items-center gap-3 pt-4 border-t">
                  <label className="text-sm text-gray-600">Years of experience:</label>
                  <input type="number" min={0} max={50} value={form.experience_years ?? ''} onChange={(e) => setForm({ ...form, experience_years: e.target.value ? parseInt(e.target.value) : null })} className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="5" />
                </div>
              </div>
            )}

            {/* Step 1: Industries */}
            {step === 1 && (
              <div className="flex flex-wrap gap-2">
                {seedData.industries.map((i) => (
                  <button key={i.id} onClick={() => toggleItem('industries', i.name)} className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${form.industries.includes(i.name) ? 'bg-indigo-600 text-white border-indigo-600 scale-105' : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}>{i.name}</button>
                ))}
              </div>
            )}

            {/* Step 2: Location */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                  {seedData.cities.map((c) => (
                    <button key={c.id} onClick={() => toggleItem('preferred_locations', c.name)} className={`px-3 py-1.5 rounded-full text-sm border-2 transition-all ${form.preferred_locations.includes(c.name) ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>{c.name}{c.state ? `, ${c.state}` : ''}</button>
                  ))}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Work style</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['remote', 'hybrid', 'onsite', 'any'].map((opt) => (
                      <button key={opt} onClick={() => setForm({ ...form, remote_preference: opt })} className={`py-3 rounded-xl text-sm font-medium capitalize border-2 transition-all ${form.remote_preference === opt ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>{opt}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Salary */}
            {step === 3 && (
              <div className="space-y-8 py-4">
                <div className="flex justify-center">
                  <select value={form.salary_currency} onChange={(e) => setForm({ ...form, salary_currency: e.target.value })} className="border-2 border-gray-200 rounded-xl px-4 py-3 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="USD">🇺🇸 USD</option>
                    <option value="CAD">🇨🇦 CAD</option>
                    <option value="GBP">🇬🇧 GBP</option>
                    <option value="EUR">🇪🇺 EUR</option>
                    <option value="INR">🇮🇳 INR</option>
                    <option value="AUD">🇦🇺 AUD</option>
                  </select>
                </div>
                <div className="flex items-center justify-center gap-4">
                  <div className="text-center">
                    <label className="text-xs text-gray-500 block mb-1">Minimum</label>
                    <input type="number" placeholder="80,000" value={form.salary_min ?? ''} onChange={(e) => setForm({ ...form, salary_min: e.target.value ? parseInt(e.target.value) : null })} className="w-36 border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <span className="text-2xl text-gray-300 mt-5">→</span>
                  <div className="text-center">
                    <label className="text-xs text-gray-500 block mb-1">Maximum</label>
                    <input type="number" placeholder="150,000" value={form.salary_max ?? ''} onChange={(e) => setForm({ ...form, salary_max: e.target.value ? parseInt(e.target.value) : null })} className="w-36 border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <p className="text-center text-sm text-gray-400">Annual salary before tax</p>
              </div>
            )}

            {/* Step 4: Skills */}
            {step === 4 && (
              <div>
                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto">
                  {seedData.skills.map((s) => (
                    <button key={s.id} onClick={() => toggleItem('skills', s.name)} className={`px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all ${form.skills.includes(s.name) ? 'bg-indigo-600 text-white border-indigo-600 scale-105' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>{s.name}</button>
                  ))}
                </div>
                {form.skills.length > 0 && <p className="mt-4 text-sm text-indigo-600 font-medium">{form.skills.length} skills selected</p>}
              </div>
            )}

            {/* Step 5: Resume Upload */}
            {step === 5 && (
              <div className="flex flex-col items-center justify-center py-4">
                {!parsing && form.skills.length === 0 && (
                  <label className="w-full border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group">
                    <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📄</div>
                    <p className="text-lg font-medium text-gray-700">Drop your resume here</p>
                    <p className="text-sm text-gray-400 mt-1">or click to browse (PDF, DOCX)</p>
                    <input type="file" accept=".pdf,.docx" onChange={handleResumeUpload} className="hidden" />
                  </label>
                )}
                {parsing && (
                  <div className="text-center py-10">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-lg font-medium text-gray-700">AI is reading your resume...</p>
                    <p className="text-sm text-gray-400 mt-1">Extracting skills, experience, and preferences</p>
                  </div>
                )}
                {!parsing && form.skills.length > 0 && (
                  <div className="w-full bg-green-50 border-2 border-green-200 rounded-2xl p-6 text-center">
                    <div className="text-4xl mb-3">✅</div>
                    <p className="text-lg font-semibold text-green-800">Resume parsed successfully!</p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">{form.skills.length} skills</span>
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">{form.job_roles.length} roles</span>
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">{form.experience_years ?? 0} yrs exp</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-8">
            <button onClick={goPrev} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${step === 0 ? 'invisible' : 'text-gray-600 hover:bg-white hover:shadow'}`}>
              ← Previous
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={goNext} className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all hover:scale-105">
                Continue →
              </button>
            ) : (
              <button onClick={handleComplete} className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all hover:scale-105">
                Complete Setup ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
