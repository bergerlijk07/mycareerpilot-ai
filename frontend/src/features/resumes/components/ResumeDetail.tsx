import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../../lib/api'
import { Chicago, Corporate, Milano, Elegant, Pantheon, Clean, Slate, Paramount, Contemporary, Professional, ResumeProfile } from './ResumeTemplates'

const COLORS = [
  '#1e293b', '#1e3a5f', '#4f46e5', '#0891b2',
  '#0d9488', '#059669', '#d97706', '#e11d48',
]

const TEMPLATES = [
  { id: 'chicago', name: 'Chicago' },
  { id: 'corporate', name: 'Corporate' },
  { id: 'milano', name: 'Milano' },
  { id: 'elegant', name: 'Elegant' },
  { id: 'pantheon', name: 'Pantheon' },
  { id: 'clean', name: 'Clean' },
  { id: 'slate', name: 'Slate' },
  { id: 'paramount', name: 'Paramount' },
  { id: 'contemporary', name: 'Contemporary' },
  { id: 'professional', name: 'Professional' },
]

const SECTIONS = [
  { key: 'heading', label: 'Heading', num: 1 },
  { key: 'summary', label: 'Summary', num: 2 },
  { key: 'skills', label: 'Skills', num: 3 },
  { key: 'experience', label: 'Experience', num: 4 },
  { key: 'education', label: 'Education', num: 5 },
  { key: 'certifications', label: 'Certifications', num: 6 },
  { key: 'languages', label: 'Languages', num: 7 },
  { key: 'websites', label: 'Websites, Portfolios, Profiles', num: 8 },
]

export default function ResumeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [color, setColor] = useState('#1e3a5f')
  const [template, setTemplate] = useState('chicago')
  const [tab, setTab] = useState<'design' | 'formatting'>('design')
  const [hoveredSection, setHoveredSection] = useState<string | null>(null)
  const [fmt, setFmt] = useState({
    fontFamily: 'Inter, sans-serif',
    fontSize: 11,
    headingSize: 13,
    sectionSpacing: 16,
    paragraphSpacing: 8,
    lineSpacing: 1.4,
    marginY: 32,
    marginX: 24,
    indent: 0,
    lineWeight: 1,
  })

  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => api.get(`/resumes/${id}`).then((r) => r.data),
  })

  const parseMutation = useMutation({
    mutationFn: () => api.post(`/resumes/${id}/parse`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resume', id] }),
  })

  if (isLoading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>

  if (parseMutation.isPending) {
    return (
      <div className="-mx-6 -my-8 min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Analyzing your resume with AI...</h2>
          <p className="text-gray-500 text-sm">Extracting experience, skills, education, and more</p>
        </div>
      </div>
    )
  }

  const profile: ResumeProfile = resume?.candidate_profile || {}
  const isEmpty = !profile.name && !profile.summary && !(profile.experience?.length) && !(profile.skills?.length)

  const handleEdit = (section: string) => navigate(`/dashboard/resumes/${id}/edit?section=${section}`)

  const renderTemplate = () => {
    const props = { profile, color, hoveredSection, onSectionHover: setHoveredSection, onEdit: handleEdit, onDelete: () => {} }
    switch (template) {
      case 'corporate': return <Corporate {...props} />
      case 'milano': return <Milano {...props} />
      case 'elegant': return <Elegant {...props} />
      case 'pantheon': return <Pantheon {...props} />
      case 'clean': return <Clean {...props} />
      case 'slate': return <Slate {...props} />
      case 'paramount': return <Paramount {...props} />
      case 'contemporary': return <Contemporary {...props} />
      case 'professional': return <Professional {...props} />
      default: return <Chicago {...props} />
    }
  }

  return (
    <div className="-mx-6 -my-8 min-h-screen bg-gray-100 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <button onClick={() => navigate('/dashboard/resumes')} className="text-sm text-gray-500 hover:text-indigo-600">← Back</button>
        <span className="text-sm font-medium text-gray-700">{resume?.file_name} ✏️</span>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 border border-gray-200 rounded text-xs font-medium hover:bg-gray-50">Download</button>
          <button className="px-3 py-1.5 border border-gray-200 rounded text-xs font-medium hover:bg-gray-50">Print</button>
          <button className="px-3 py-1.5 border border-gray-200 rounded text-xs font-medium hover:bg-gray-50">Email</button>
          <button onClick={() => { if (confirm('Delete this resume?')) { api.delete(`/resumes/${id}`).then(() => navigate('/dashboard/resumes')) } }} className="px-3 py-1.5 border border-red-200 text-red-600 rounded text-xs font-medium hover:bg-red-50">Delete</button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Design */}
        <div className="w-64 bg-slate-800 text-white flex-shrink-0 overflow-y-auto">
          <div className="flex border-b border-slate-700">
            <button onClick={() => setTab('design')} className={`flex-1 py-3 text-sm font-medium transition ${tab === 'design' ? 'bg-slate-700' : 'text-slate-400 hover:text-white'}`}>🎨 Design</button>
            <button onClick={() => setTab('formatting')} className={`flex-1 py-3 text-sm font-medium transition ${tab === 'formatting' ? 'bg-slate-700' : 'text-slate-400 hover:text-white'}`}>Tt Formatting</button>
          </div>
          {tab === 'design' && (
            <div className="p-4 space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-3">Colors</h3>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((c) => (
                    <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full border-2 transition-all ${color === c ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`} style={{ backgroundColor: c }}>
                      {color === c && <span className="text-white text-xs flex items-center justify-center h-full">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">Templates</h3>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES.map((t) => (
                    <button key={t.id} onClick={() => setTemplate(t.id)} className={`relative rounded-lg overflow-hidden border-2 transition-all ${template === t.id ? 'border-indigo-400' : 'border-slate-600 hover:border-slate-400'}`}>
                      <div className="aspect-[3/4] bg-white p-1.5">
                        <div className="h-3 rounded-sm mb-1" style={{ backgroundColor: color }}></div>
                        <div className="space-y-0.5">
                          <div className="h-1 bg-gray-200 rounded-full w-3/4"></div>
                          <div className="h-1 bg-gray-200 rounded-full w-1/2"></div>
                          <div className="h-1 bg-gray-100 rounded-full w-full mt-1"></div>
                        </div>
                      </div>
                      {template === t.id && <div className="absolute top-1 right-1 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center"><span className="text-[8px] text-white">✓</span></div>}
                      <p className="text-[9px] text-center py-0.5 bg-slate-700">{t.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {tab === 'formatting' && (
            <div className="p-4 space-y-5">
              <h3 className="font-bold text-sm">Font Formatting</h3>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Font Style</label>
                <select value={fmt.fontFamily} onChange={(e) => setFmt({ ...fmt, fontFamily: e.target.value })} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm">
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="'Times New Roman', serif">Times New Roman</option>
                  <option value="Georgia, serif">Georgia</option>
                  <option value="'Courier New', monospace">Courier New</option>
                  <option value="Arial, sans-serif">Arial</option>
                  <option value="Helvetica, sans-serif">Helvetica</option>
                  <option value="Verdana, sans-serif">Verdana</option>
                </select>
              </div>
              <Slider label="Font Size" value={fmt.fontSize} min={8} max={14} unit="pt" onChange={(v) => setFmt({ ...fmt, fontSize: v })} />
              <Slider label="Heading Size" value={fmt.headingSize} min={10} max={18} unit="pt" onChange={(v) => setFmt({ ...fmt, headingSize: v })} />
              <div className="border-t border-dashed border-slate-600 my-4"></div>
              <h3 className="font-bold text-sm">Document Formatting</h3>
              <Slider label="Section Spacing" value={fmt.sectionSpacing} min={8} max={32} unit="px" onChange={(v) => setFmt({ ...fmt, sectionSpacing: v })} />
              <Slider label="Paragraph Spacing" value={fmt.paragraphSpacing} min={4} max={20} unit="px" onChange={(v) => setFmt({ ...fmt, paragraphSpacing: v })} />
              <Slider label="Line Spacing" value={fmt.lineSpacing} min={1} max={2} step={0.1} unit="" onChange={(v) => setFmt({ ...fmt, lineSpacing: v })} />
              <Slider label="Top & Bottom Margin" value={fmt.marginY} min={16} max={56} unit="px" onChange={(v) => setFmt({ ...fmt, marginY: v })} />
              <Slider label="Side Margins" value={fmt.marginX} min={16} max={48} unit="px" onChange={(v) => setFmt({ ...fmt, marginX: v })} />
              <Slider label="Paragraph Indent" value={fmt.indent} min={0} max={24} unit="px" onChange={(v) => setFmt({ ...fmt, indent: v })} />
              <Slider label="Line Weight" value={fmt.lineWeight} min={0.5} max={3} step={0.5} unit="px" onChange={(v) => setFmt({ ...fmt, lineWeight: v })} />
            </div>
          )}
        </div>

        {/* Center - Resume Preview */}
        <div className="flex-1 overflow-y-auto p-8 flex justify-center">
          {isEmpty ? (
            <div className="w-[650px] bg-white shadow-xl rounded-sm min-h-[900px] flex items-center justify-center">
              <div className="text-center p-10">
                <span className="text-6xl block mb-4">📄</span>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Resume not yet analyzed</h3>
                <p className="text-gray-500 text-sm mb-6 max-w-sm">Click below to let our AI extract your experience, skills, education, and more.</p>
                <button onClick={() => parseMutation.mutate()} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg">✨ Analyze with AI</button>
                {parseMutation.isError && <p className="mt-3 text-sm text-red-500">Parsing failed. Check AWS/Bedrock config.</p>}
              </div>
            </div>
          ) : (
            <div className="w-[650px] bg-white shadow-xl rounded-sm overflow-hidden">
              <style>{`
                .resume-preview { font-family: ${fmt.fontFamily}; font-size: ${fmt.fontSize}pt; line-height: ${fmt.lineSpacing}; }
                .resume-preview h1, .resume-preview h2, .resume-preview h3 { font-size: ${fmt.headingSize}pt !important; }
                .resume-preview p, .resume-preview li { margin-bottom: ${fmt.paragraphSpacing}px; text-indent: ${fmt.indent}px; }
                .resume-preview > div { padding: ${fmt.marginY}px ${fmt.marginX}px; }
                .resume-preview section, .resume-preview [class*="mb-"] { margin-bottom: ${fmt.sectionSpacing}px; }
                .resume-preview hr, .resume-preview [class*="border-b"] { border-width: ${fmt.lineWeight}px; }
              `}</style>
              <div className="resume-preview">
                {renderTemplate()}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Sections */}
        <div className="w-64 bg-white border-l border-gray-200 flex-shrink-0 overflow-y-auto p-4">
          <div className="flex gap-2 mb-4">
            <button className="flex-1 flex flex-col items-center gap-1 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-xs"><span>⬇️</span>Download</button>
            <button className="flex-1 flex flex-col items-center gap-1 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-xs"><span>🖨️</span>Print</button>
            <button className="flex-1 flex flex-col items-center gap-1 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-xs"><span>✉️</span>Email</button>
          </div>
          <button className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 rounded-full mb-4 transition">Save & Next</button>
          <div className="border-t border-dashed border-gray-300 my-4"></div>
          <button className="w-full flex items-center gap-2 text-sm text-amber-600 font-medium mb-4 hover:text-amber-700"><span>🔤</span>Spell Check</button>
          <div className="border-t border-dashed border-gray-300 my-4"></div>
          <h3 className="font-semibold text-gray-900 mb-3">Resume Sections</h3>
          <div className="space-y-1">
            {SECTIONS.map((s) => (
              <button key={s.key} onClick={() => handleEdit(s.key)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-indigo-50 transition group">
                <span className="w-6 h-6 rounded-full bg-slate-800 text-white text-xs flex items-center justify-center flex-shrink-0">{s.num}</span>
                <span className="text-sm text-gray-700 group-hover:text-indigo-700">{s.label}</span>
              </button>
            ))}
          </div>
          <button className="w-full flex items-center justify-center gap-2 mt-4 py-2.5 text-sm text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition">+ Add a section</button>
        </div>
      </div>
    </div>
  )
}

function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-xs text-slate-400">{label}</label>
        <span className="text-xs text-slate-300">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full h-1 bg-slate-600 rounded-full appearance-none cursor-pointer accent-green-400" />
    </div>
  )
}
