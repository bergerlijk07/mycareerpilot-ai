import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../../store'
import useEmblaCarousel from 'embla-carousel-react'
import api from '../../../lib/api'

interface Testimonial {
  name: string
  role: string
  text: string
  rating: number
}

const FEATURES = [
  { icon: '🔍', title: 'Smart Job Discovery', desc: 'AI scans thousands of listings nightly and finds roles that match your skills, experience, and preferences.', color: 'from-blue-500 to-indigo-600' },
  { icon: '📄', title: 'Resume Optimization', desc: 'Generates ATS-friendly, tailored resumes for each job — without inventing experience.', color: 'from-emerald-500 to-teal-600' },
  { icon: '✉️', title: 'Cover Letter Generation', desc: "Personalized cover letters that connect your background to each role's requirements.", color: 'from-purple-500 to-violet-600' },
  { icon: '💰', title: 'Salary Insights', desc: 'Transparent salary parsing from job posts with confidence scoring and normalization.', color: 'from-amber-500 to-orange-600' },
  { icon: '🚀', title: 'Auto Apply', desc: 'Let MyCareerPilot apply to hundreds of jobs for you automatically. Save time and get hired faster.', color: 'from-rose-500 to-pink-600' },
  { icon: '📊', title: 'Job Pipeline Dashboard', desc: 'Track discovered jobs, scores, documents, and application status in one place.', color: 'from-cyan-500 to-blue-600' },
]

const COMPANIES = ['Google', 'Microsoft', 'Meta', 'Amazon', 'Stripe', 'Shopify', 'Coinbase', 'Spotify', 'Netflix', 'Apple']

const AUTO_APPLY_JOBS = [
  { company: 'Google', role: 'Staff Engineer', dept: 'AI/ML', time: 'Just now', tags: ['TensorFlow', 'ML'], status: 'Applying Now', statusColor: 'text-indigo-600' },
  { company: 'Stripe', role: 'Data Analyst', dept: 'Finance', time: '3h', tags: ['Analytics', 'Python'], status: 'Applied', statusColor: 'text-green-600' },
  { company: 'Microsoft', role: 'Strategy Partner', dept: 'Corporate', time: '4h', tags: ['Strategy', 'Leadership'], status: 'Applied', statusColor: 'text-green-600' },
  { company: 'Meta', role: 'Product Manager', dept: 'Technology', time: '5h', tags: ['Product', 'AI/ML'], status: 'Applied', statusColor: 'text-green-600' },
  { company: 'Amazon', role: 'Software Engineer', dept: 'Engineering', time: '6h', tags: ['React', 'Node.js'], status: 'Applied', statusColor: 'text-green-600' },
]

const STEPS = [
  { num: '01', title: 'Upload Your Resume', desc: 'Upload your master resume. Our AI extracts your skills, experience, and creates a structured profile.' },
  { num: '02', title: 'Set Your Criteria', desc: 'Define job titles, locations, salary range, remote preference, and keywords you care about.' },
  { num: '03', title: 'AI Works Overnight', desc: 'Every night, MyCareerPilot searches jobs, scores matches, and generates tailored documents.' },
  { num: '04', title: 'Review & Apply', desc: 'Wake up to high-match jobs with optimized resumes and cover letters ready to submit.' },
]

export default function Home() {
  const token = useAppSelector((s) => s.auth.token)
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [userCount, setUserCount] = useState<number>(0)
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' })
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    api.get('/public/testimonials').then((r) => setTestimonials(r.data)).catch(() => {})
    api.get('/public/stats').then((r) => setUserCount(r.data.user_count)).catch(() => {})
  }, [])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    emblaApi.on('select', onSelect)
    onSelect()
  }, [emblaApi, onSelect])

  // Auto-play carousel
  useEffect(() => {
    if (!emblaApi || testimonials.length === 0) return
    const interval = setInterval(() => emblaApi.scrollNext(), 5000)
    return () => clearInterval(interval)
  }, [emblaApi, testimonials])

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-sm border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-2xl font-bold text-indigo-600">MyCareerPilot AI</span>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-indigo-600 transition">Features</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-indigo-600 transition">How It Works</a>
            <a href="#testimonials" className="text-gray-600 hover:text-indigo-600 transition">Testimonials</a>
            {token ? (
              <Link to="/dashboard" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-indigo-600 transition">Log in</Link>
                <Link to="/get-started" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition">Get Started Free</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
              AI-Powered Career Automation
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
              Stop Applying for Weeks.<br />
              <span className="text-indigo-600">Start Interviewing in Days.</span>
            </h1>
            <p className="mt-6 text-xl text-gray-600 leading-relaxed">
              MyCareerPilot finds high-match roles, tailors your resume & cover letter, auto-applies, and coaches you — so you move from submit to getting a job fast.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to="/get-started" className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition text-center shadow-lg shadow-indigo-200">
                Start Now →
              </Link>
            </div>
            <div className="mt-6 flex items-center gap-2">
              <div className="flex text-amber-400 text-sm">★★★★★</div>
              <span className="text-sm text-gray-500">Loved by <span className="font-semibold text-gray-700">{userCount.toLocaleString()}+</span> users</span>
            </div>
          </div>

          {/* Auto Apply Job Cards - AIApply style */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-semibold">Auto Apply To Jobs</h3>
                  <span className="text-white/80 text-sm">587 Jobs</span>
                </div>
              </div>
              <div className="divide-y divide-gray-50">
                {AUTO_APPLY_JOBS.map((job, i) => (
                  <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors" style={{ animation: `fadeSlideIn 0.5s ease ${i * 0.1}s both` }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center text-xs font-bold text-gray-600">
                        {job.company[0]}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-900">{job.role}</p>
                        <p className="text-xs text-gray-500">{job.dept} • {job.time}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-semibold ${job.statusColor}`}>
                        {job.status === 'Applying Now' && <span className="inline-block w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse mr-1"></span>}
                        {job.status}
                      </p>
                      <div className="flex gap-1 mt-1">
                        {job.tags.map((t) => (
                          <span key={t} className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Company Logos Marquee - AIApply style */}
      <section className="py-10 bg-gray-50 border-y border-gray-100 overflow-hidden">
        <p className="text-center text-sm text-gray-500 font-medium mb-6">Get hired by top companies worldwide</p>
        <div className="relative">
          <div className="flex animate-marquee gap-12 items-center">
            {[...COMPANIES, ...COMPANIES].map((company, i) => {
              const colors = ['bg-indigo-50 text-indigo-600 border-indigo-100', 'bg-emerald-50 text-emerald-600 border-emerald-100', 'bg-rose-50 text-rose-600 border-rose-100', 'bg-amber-50 text-amber-600 border-amber-100', 'bg-cyan-50 text-cyan-600 border-cyan-100', 'bg-purple-50 text-purple-600 border-purple-100', 'bg-pink-50 text-pink-600 border-pink-100', 'bg-teal-50 text-teal-600 border-teal-100', 'bg-orange-50 text-orange-600 border-orange-100', 'bg-blue-50 text-blue-600 border-blue-100']
              return (
                <div key={i} className={`flex-shrink-0 px-6 py-3 rounded-lg shadow-sm border ${colors[i % colors.length]}`}>
                  <span className="text-lg font-bold">{company}</span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-indigo-600 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { val: `${userCount.toLocaleString()}+`, label: 'Active Users' },
            { val: '372,241+', label: 'Jobs Auto-Applied' },
            { val: '87%', label: 'Match Accuracy' },
            { val: '3x', label: 'Faster Job Search' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-white">{s.val}</p>
              <p className="text-indigo-200 mt-1 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Boxes - with hover effects like AIApply/Sonara */}
      <section id="features" className="py-24 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Everything you need to get a job FAST!</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">From discovery to application — MyCareerPilot automates the tedious parts so you can focus on interviews.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="group relative bg-white p-8 rounded-2xl border border-gray-100 hover:border-transparent hover:shadow-xl transition-all duration-300 overflow-hidden">
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                <div className="relative">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <span className="filter brightness-0 invert">{f.icon}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mt-5 group-hover:text-indigo-600 transition-colors">{f.title}</h3>
                  <p className="text-gray-600 mt-3 leading-relaxed text-sm">{f.desc}</p>
                  <div className="mt-4 flex items-center text-indigo-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Learn more <span className="ml-1">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">How CareerPilot Works</h2>
            <p className="mt-4 text-lg text-gray-600">Four simple steps to automate your job search</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((s, i) => (
              <div key={s.num} className="relative group">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all duration-300">
                  <span className="text-5xl font-bold bg-gradient-to-br from-indigo-200 to-purple-200 bg-clip-text text-transparent">{s.num}</span>
                  <h3 className="text-lg font-semibold text-gray-900 mt-3">{s.title}</h3>
                  <p className="text-gray-600 mt-2 text-sm leading-relaxed">{s.desc}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 text-gray-300 text-xl">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* "You are 80% more likely" section - AIApply style */}
      <section className="py-24 px-6 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            You are <span className="text-amber-300">80%</span> more likely to get<br />a job faster if you use CareerPilot
          </h2>
          <p className="mt-6 text-lg text-indigo-100 max-w-2xl mx-auto">
            Our AI handles the repetitive work — finding jobs, tailoring resumes, writing cover letters — so you can focus on preparing for interviews.
          </p>
          <Link to="/get-started" className="inline-block mt-10 bg-white text-indigo-600 px-10 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-50 transition shadow-xl">
            Start Now — It's Free
          </Link>
        </div>
      </section>

      {/* Testimonial Carousel */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Loved by Job Seekers</h2>
            <p className="mt-4 text-lg text-gray-600">Real results from real professionals</p>
          </div>

          {testimonials.length > 0 ? (
            <div className="relative">
              <div className="overflow-hidden" ref={emblaRef}>
                <div className="flex gap-6">
                  {testimonials.map((t, i) => {
                    const colors = [
                      'from-indigo-500 to-purple-600',
                      'from-emerald-500 to-teal-600',
                      'from-rose-500 to-pink-600',
                      'from-amber-500 to-orange-600',
                      'from-cyan-500 to-blue-600',
                      'from-violet-500 to-fuchsia-600',
                    ]
                    const bg = colors[i % colors.length]
                    return (
                      <div key={i} className="flex-[0_0_100%] md:flex-[0_0_33.333%] min-w-0 px-2">
                        <div className={`bg-gradient-to-br ${bg} p-8 rounded-2xl shadow-lg h-full hover:shadow-xl transition-shadow`}>
                          <div className="flex gap-1 mb-4">{[...Array(t.rating)].map((_, j) => <span key={j} className="text-amber-300">★</span>)}</div>
                          <p className="text-white/90 leading-relaxed text-sm">"{t.text}"</p>
                          <div className="mt-6 flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white font-bold text-sm">{t.name[0]}</div>
                            <div>
                              <p className="font-semibold text-white text-sm">{t.name}</p>
                              <p className="text-white/70 text-xs">{t.role}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              {/* Carousel dots */}
              <div className="flex justify-center gap-2 mt-8">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => emblaApi?.scrollTo(i)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${i === selectedIndex ? 'bg-indigo-600 w-8' : 'bg-gray-300'}`}
                    aria-label={`Go to testimonial ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-48 animate-pulse"></div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-gray-900">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white">Ready to Automate Your Job Search?</h2>
          <p className="mt-4 text-lg text-gray-300">Join thousands of professionals who wake up to perfectly matched jobs with tailored resumes ready to go.</p>
          <Link to="/get-started" className="inline-block mt-8 bg-indigo-600 text-white px-10 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition shadow-lg">
            Get Started Free →
          </Link>
          <p className="mt-4 text-gray-500 text-sm">No credit card required • Set up in 2 minutes</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 py-16 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div>
            <span className="text-xl font-bold text-white">CareerPilot AI</span>
            <p className="mt-3 text-gray-400 text-sm leading-relaxed">AI-powered career automation that discovers jobs, optimizes resumes, and accelerates your job search.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#features" className="hover:text-white transition">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-white transition">How It Works</a></li>
              <li><a href="#" className="hover:text-white transition">Pricing</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition">Blog</a></li>
              <li><a href="#" className="hover:text-white transition">Resume Tips</a></li>
              <li><a href="#" className="hover:text-white transition">Interview Guide</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition">About</a></li>
              <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
          © 2026 CareerPilot AI. All rights reserved.
        </div>
      </footer>

      {/* CSS Animations */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
