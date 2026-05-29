import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAppSelector } from '../../../store'

const ROLES = ['Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'Product Manager', 'DevOps Engineer', 'UX Designer', 'Mobile Developer', 'Machine Learning Engineer', 'QA Engineer', 'Engineering Manager', 'Solutions Architect', 'Data Analyst', 'Cloud Engineer']
const EXPERIENCE = ['0-1 years', '2-3 years', '4-6 years', '7-10 years', '10+ years']
const WORK_STYLES = [
  { value: 'remote', icon: '🏠', label: 'Remote', desc: 'Work from anywhere' },
  { value: 'hybrid', icon: '🔄', label: 'Hybrid', desc: '2-3 days in office' },
  { value: 'onsite', icon: '🏢', label: 'On-site', desc: 'Full time in office' },
  { value: 'any', icon: '✨', label: 'Any', desc: "I'm flexible" },
]
const SALARY_RANGES = ['$50K - $80K', '$80K - $120K', '$120K - $160K', '$160K - $200K', '$200K - $250K', '$250K+']
const JOB_SEARCH_STATUS = [
  { value: 'active', icon: '🔥', label: 'Actively looking', desc: 'Ready to start ASAP' },
  { value: 'open', icon: '👀', label: 'Open to offers', desc: 'Not in a rush' },
  { value: 'exploring', icon: '🧭', label: 'Just exploring', desc: 'Seeing what\'s out there' },
]

const STEPS = [
  { title: 'What role are you looking for?', subtitle: 'Select one or more roles' },
  { title: 'How much experience do you have?', subtitle: 'This helps us find the right level' },
  { title: 'What\'s your preferred work style?', subtitle: 'Where do you want to work?' },
  { title: 'What\'s your salary expectation?', subtitle: 'We\'ll match jobs in your range' },
  { title: 'What\'s your job search status?', subtitle: 'How urgently are you looking?' },
  { title: 'Upload your resume', subtitle: 'Our AI tailors applications for you' },
]

export default function GetStarted() {
  const [step, setStep] = useState(0)
  const [quiz, setQuiz] = useState({
    roles: [] as string[],
    experience: '',
    workStyle: '',
    salary: '',
    status: '',
  })
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const token = useAppSelector((s) => s.auth.token)
  const navigate = useNavigate()

  const toggleRole = (role: string) => {
    setQuiz((q) => ({
      ...q,
      roles: q.roles.includes(role) ? q.roles.filter((r) => r !== role) : [...q.roles, role],
    }))
  }

  const canProceed = () => {
    if (step === 0) return quiz.roles.length > 0
    if (step === 1) return !!quiz.experience
    if (step === 2) return !!quiz.workStyle
    if (step === 3) return !!quiz.salary
    if (step === 4) return !!quiz.status
    return true
  }

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(step + 1)
    else handleFinish()
  }

  const handleFinish = () => {
    // Store quiz data for onboarding
    sessionStorage.setItem('quiz_data', JSON.stringify(quiz))
    if (token) navigate('/onboarding')
    else navigate('/signup')
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600">CareerPilot AI</Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">Step {step + 1} of {STEPS.length}</span>
          {token ? (
            <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-500 hover:text-gray-700">Skip →</button>
          ) : (
            <Link to="/login" className="text-sm text-indigo-600 font-medium hover:underline">Already have an account?</Link>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6">
        <div className="max-w-xl mx-auto h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">{STEPS[step].title}</h2>
            <p className="mt-2 text-gray-500">{STEPS[step].subtitle}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 min-h-[320px]">
            {/* Step 0: Roles */}
            {step === 0 && (
              <div className="flex flex-wrap gap-2">
                {ROLES.map((role) => (
                  <button key={role} onClick={() => toggleRole(role)} className={`px-4 py-2.5 rounded-full text-sm font-medium border-2 transition-all ${quiz.roles.includes(role) ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-105' : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}>
                    {quiz.roles.includes(role) && '✓ '}{role}
                  </button>
                ))}
              </div>
            )}

            {/* Step 1: Experience */}
            {step === 1 && (
              <div className="grid gap-3">
                {EXPERIENCE.map((exp) => (
                  <button key={exp} onClick={() => setQuiz({ ...quiz, experience: exp })} className={`w-full p-4 rounded-xl text-left font-medium border-2 transition-all ${quiz.experience === exp ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-md' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>
                    {exp}
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Work Style */}
            {step === 2 && (
              <div className="grid grid-cols-2 gap-4">
                {WORK_STYLES.map((ws) => (
                  <button key={ws.value} onClick={() => setQuiz({ ...quiz, workStyle: ws.value })} className={`p-6 rounded-xl text-center border-2 transition-all ${quiz.workStyle === ws.value ? 'bg-indigo-50 border-indigo-600 shadow-md scale-105' : 'border-gray-200 hover:border-indigo-300'}`}>
                    <span className="text-3xl block mb-2">{ws.icon}</span>
                    <p className="font-semibold text-gray-900">{ws.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{ws.desc}</p>
                  </button>
                ))}
              </div>
            )}

            {/* Step 3: Salary */}
            {step === 3 && (
              <div className="grid grid-cols-2 gap-3">
                {SALARY_RANGES.map((range) => (
                  <button key={range} onClick={() => setQuiz({ ...quiz, salary: range })} className={`p-4 rounded-xl text-center font-medium border-2 transition-all ${quiz.salary === range ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-md scale-105' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>
                    {range}
                  </button>
                ))}
              </div>
            )}

            {/* Step 4: Job Search Status */}
            {step === 4 && (
              <div className="grid gap-4">
                {JOB_SEARCH_STATUS.map((s) => (
                  <button key={s.value} onClick={() => setQuiz({ ...quiz, status: s.value })} className={`w-full p-5 rounded-xl text-left border-2 transition-all flex items-center gap-4 ${quiz.status === s.value ? 'bg-indigo-50 border-indigo-600 shadow-md' : 'border-gray-200 hover:border-indigo-300'}`}>
                    <span className="text-3xl">{s.icon}</span>
                    <div>
                      <p className="font-semibold text-gray-900">{s.label}</p>
                      <p className="text-sm text-gray-500">{s.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 5: Resume Upload */}
            {step === 5 && (
              <div className="flex flex-col items-center justify-center py-4">
                {!resumeFile ? (
                  <label className="w-full border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group">
                    <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📄</div>
                    <p className="text-lg font-medium text-gray-700">Drop your resume here</p>
                    <p className="text-sm text-gray-400 mt-1">or click to browse (PDF, DOCX)</p>
                    <input type="file" accept=".pdf,.docx" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} className="hidden" />
                  </label>
                ) : (
                  <div className="w-full bg-green-50 border-2 border-green-200 rounded-2xl p-6 text-center">
                    <div className="text-4xl mb-3">✅</div>
                    <p className="text-lg font-semibold text-green-800">Resume uploaded!</p>
                    <p className="text-sm text-gray-500 mt-1">{resumeFile.name}</p>
                    <button onClick={() => setResumeFile(null)} className="mt-3 text-sm text-indigo-600 hover:underline">Change file</button>
                  </div>
                )}
                <p className="mt-6 text-sm text-gray-400 text-center">
                  You can also skip this and upload later
                </p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button onClick={() => setStep(Math.max(0, step - 1))} className={`px-6 py-3 rounded-xl font-medium transition-all ${step === 0 ? 'invisible' : 'text-gray-600 hover:bg-white hover:shadow'}`}>
              ← Back
            </button>
            <button onClick={handleNext} disabled={!canProceed()} className={`px-8 py-3 rounded-xl font-semibold transition-all shadow-lg ${canProceed() ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 hover:scale-105' : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'}`}>
              {step === STEPS.length - 1 ? 'Start Auto-Applying →' : 'Continue →'}
            </button>
          </div>

          {/* Skip resume step */}
          {step === 5 && (
            <div className="text-center mt-4">
              <button onClick={handleFinish} className="text-sm text-gray-400 hover:text-indigo-600 transition">
                Skip and continue without resume
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
