import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../../lib/api'

const EXAMPLE_JOBS = ['Senior Software Engineer', 'Software Development Manager', 'Engineering Manager', 'Solutions Architect', 'Principal Engineer']
const TONE_LABELS = ['Very Casual', 'Casual', 'Neutral', 'Formal', 'Very Formal']
const GENERATION_STEPS = ['Generating cover letter', 'Generating resume', 'Generating follow-up email', 'Finding matching jobs']

export default function ApplicationKit() {
  const [searchParams] = useSearchParams()
  const resumeId = searchParams.get('resume')
  const navigate = useNavigate()

  const [step, setStep] = useState<'form' | 'generating' | 'done'>('form')
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [tone, setTone] = useState(2) // 0-4, default Neutral
  const [genStep, setGenStep] = useState(0)

  const { data: resume } = useQuery({
    queryKey: ['resume', resumeId],
    queryFn: () => api.get(`/resumes/${resumeId}`).then((r) => r.data),
    enabled: !!resumeId,
  })

  const profile = resume?.candidate_profile || {}

  // Auto-fill job title from profile
  useEffect(() => {
    if (profile.title && !jobTitle) setJobTitle(profile.title)
  }, [profile.title])

  // Simulate generation progress
  useEffect(() => {
    if (step !== 'generating') return
    const interval = setInterval(() => {
      setGenStep((s) => {
        if (s >= GENERATION_STEPS.length - 1) {
          clearInterval(interval)
          setTimeout(() => setStep('done'), 1500)
          return s
        }
        return s + 1
      })
    }, 3000)
    return () => clearInterval(interval)
  }, [step])

  const handleGenerate = () => {
    setGenStep(0)
    setStep('generating')
  }

  if (step === 'generating') {
    return (
      <div className="-mx-6 -my-8 min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <span>✨</span> CareerPilot is crafting your kit
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 text-center mb-2">
          Generating your <span className="text-indigo-600">application kit</span>
        </h1>
        <p className="text-gray-500 mb-10">This usually takes about 20 seconds</p>

        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-lg p-8 max-w-lg w-full">
          {/* Animated icon */}
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          </div>

          <p className="text-center text-indigo-600 font-medium mb-4">{GENERATION_STEPS[genStep]}</p>

          {/* Progress bar */}
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-green-500 rounded-full transition-all duration-1000" style={{ width: `${((genStep + 1) / GENERATION_STEPS.length) * 100}%` }}></div>
          </div>
          <p className="text-xs text-gray-400 mb-6">Step {genStep + 1} of {GENERATION_STEPS.length}</p>

          {/* Steps checklist */}
          <div className="grid grid-cols-2 gap-3">
            {GENERATION_STEPS.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className={`text-sm ${i <= genStep ? 'text-indigo-600' : 'text-gray-300'}`}>
                  {i < genStep ? '✓' : i === genStep ? '◉' : '○'}
                </span>
                <span className={`text-sm ${i === genStep ? 'font-semibold text-gray-900' : i < genStep ? 'text-gray-600' : 'text-gray-400'}`}>{s}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">🔒 Your data is processed securely.</p>
        </div>
      </div>
    )
  }

  if (step === 'done') {
    return (
      <div className="-mx-6 -my-8 min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
          <span className="text-5xl block mb-4">🎉</span>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Kit Ready!</h2>
          <p className="text-gray-500 mb-6">Your tailored resume, cover letter, and follow-up email are ready.</p>
          <button onClick={() => navigate(`/dashboard/resumes/${resumeId}`)} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            View Your Resume →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="-mx-6 -my-8 min-h-screen bg-gray-100 flex flex-col items-center px-4 py-10">
      {/* Step indicators */}
      <div className="flex items-center gap-0 mb-8">
        <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-white border border-gray-200 text-gray-600">1 Import</span>
        <div className="w-8 h-px bg-gray-300"></div>
        <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-indigo-600 text-white">2 Application Kit</span>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">What role are you applying for?</h1>
      <p className="text-gray-500 text-center mb-8">Enter your target role and paste the job description to build your Application Kit.</p>

      <div className="bg-white rounded-2xl shadow-sm p-8 max-w-lg w-full">
        {/* Resume card */}
        <h3 className="font-semibold text-gray-900 mb-3">Your Resume</h3>
        <div className="bg-gray-50 rounded-xl p-4 mb-6 flex items-center justify-between border border-gray-100">
          <div>
            <p className="font-medium text-gray-900">{profile.name || 'Your Name'}</p>
            <p className="text-sm text-gray-500">{profile.title || 'Professional Title'}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">{profile.phone}</span>
            <span className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs">✓</span>
          </div>
        </div>

        {/* Job Title */}
        <label className="block font-semibold text-gray-900 mb-1">Job Title</label>
        <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm mb-1 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Senior Software Engineer" />
        <p className="text-xs text-gray-400 mb-5">Paste the job description for the role you want to target.</p>

        {/* Job Description */}
        <label className="block font-semibold text-gray-900 mb-1">Job Description for Application Kit</label>
        <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} rows={6} className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Paste the job description here" />

        {/* Example jobs */}
        <p className="text-xs text-gray-500 mb-2">Or simply click one of the example jobs</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {EXAMPLE_JOBS.map((j) => (
            <button key={j} onClick={() => setJobTitle(j)} className="text-xs px-3 py-1.5 border border-gray-200 rounded-full hover:border-indigo-300 hover:text-indigo-600 transition">{j}</button>
          ))}
        </div>

        {/* Tone slider */}
        <div className="mb-2">
          <input type="range" min={0} max={4} value={tone} onChange={(e) => setTone(Number(e.target.value))} className="w-full accent-gray-900" />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            {TONE_LABELS.map((l) => <span key={l}>{l}</span>)}
          </div>
        </div>
      </div>

      {/* Generate button */}
      <button onClick={handleGenerate} disabled={!jobTitle} className={`mt-6 px-12 py-3 rounded-lg font-semibold text-lg transition ${jobTitle ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
        Generate
      </button>
    </div>
  )
}
