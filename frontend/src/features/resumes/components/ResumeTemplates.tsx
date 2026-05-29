import React from 'react'

export interface ResumeProfile {
  name?: string
  title?: string
  email?: string
  phone?: string
  location?: string
  summary?: string
  skills?: string[]
  experience?: { title: string; company: string; city?: string; province?: string; duration?: string; start_month?: string; start_year?: string; end_month?: string; end_year?: string; current?: boolean; bullets?: string[] }[]
  education?: { degree: string; school: string; city?: string; year?: string }[]
  certifications?: string[]
  languages?: string[]
  websites?: string[]
}

interface Props {
  profile: ResumeProfile
  color: string
  onSectionHover?: (key: string | null) => void
  hoveredSection?: string | null
  onEdit?: (section: string) => void
  onDelete?: (section: string) => void
}

function SectionWrapper({ sectionKey, hovered, onHover, onEdit, onDelete, children }: { sectionKey: string; label: string; hovered: boolean; onHover: (k: string | null) => void; onEdit?: (s: string) => void; onDelete?: (s: string) => void; children: React.ReactNode }) {
  return (
    <div className="relative group" onMouseEnter={() => onHover(sectionKey)} onMouseLeave={() => onHover(null)}>
      {hovered && (
        <div className="absolute -top-1 right-0 flex items-center gap-1 z-10 bg-white shadow-lg rounded-md px-1 py-0.5 border border-gray-200">
          <button onClick={() => onEdit?.(sectionKey)} className="text-xs px-2 py-1 text-indigo-600 hover:bg-indigo-50 rounded font-medium">Rename</button>
          <button onClick={() => onDelete?.(sectionKey)} className="text-xs px-1.5 py-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">🗑️</button>
          <button className="text-xs px-1.5 py-1 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded">✦</button>
        </div>
      )}
      <div className={`transition-all rounded ${hovered ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}`}>
        {children}
      </div>
    </div>
  )
}

function dur(exp: NonNullable<ResumeProfile['experience']>[number]) {
  return exp.duration || `${exp.start_month || ''} ${exp.start_year || ''} - ${exp.current ? 'Present' : `${exp.end_month || ''} ${exp.end_year || ''}`}`
}

function useProps(props: Props) {
  return { p: props.profile, hover: props.hoveredSection || '', setHover: props.onSectionHover || (() => {}), onEdit: props.onEdit, onDelete: props.onDelete, color: props.color }
}

// 1. Chicago - Basic single-column, colored section headers with horizontal lines
export function Chicago(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px] p-8">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-600">{p.title}</p>
        <div className="flex justify-center gap-3 mt-1 text-xs text-gray-500">
          {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
        </div>
      </div>
      <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-4">
          <h2 className="text-sm font-bold uppercase mb-1" style={{ color }}>Summary</h2>
          <div className="h-px bg-gray-300 mb-2"></div>
          <p className="text-xs text-gray-600 leading-relaxed">{p.summary}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-4">
          <h2 className="text-sm font-bold uppercase mb-1" style={{ color }}>Experience</h2>
          <div className="h-px bg-gray-300 mb-2"></div>
          {(p.experience || []).map((exp, i) => (
            <div key={i} className="mb-3 text-xs">
              <div className="flex justify-between"><span className="font-bold">{exp.title}</span><span className="text-gray-500">{dur(exp)}</span></div>
              <p className="text-gray-600 italic">{exp.company}{exp.city ? `, ${exp.city}` : ''}</p>
              {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
            </div>
          ))}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-4">
          <h2 className="text-sm font-bold uppercase mb-1" style={{ color }}>Education</h2>
          <div className="h-px bg-gray-300 mb-2"></div>
          {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600">{edu.degree} — {edu.school}, {edu.year}</p>)}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-4">
          <h2 className="text-sm font-bold uppercase mb-1" style={{ color }}>Skills</h2>
          <div className="h-px bg-gray-300 mb-2"></div>
          <p className="text-xs text-gray-600">{(p.skills || []).join(' • ')}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div>
          <h2 className="text-sm font-bold uppercase mb-1" style={{ color }}>Certifications</h2>
          <div className="h-px bg-gray-300 mb-2"></div>
          <ul className="text-xs text-gray-600">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
        </div>
      </SectionWrapper>
    </div>
  )
}

// 2. Corporate - Two-column, left narrow colored sidebar
export function Corporate(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="flex min-h-[900px]">
      <div className="w-[180px] flex-shrink-0 p-4 text-white text-xs" style={{ backgroundColor: color }}>
        <SectionWrapper sectionKey="heading" label="Contact" hovered={hover === 'heading'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h3 className="font-bold uppercase text-[10px] mb-1 opacity-80">Contact</h3>
            {p.email && <p className="opacity-90">{p.email}</p>}
            {p.phone && <p className="opacity-90">{p.phone}</p>}
            {p.location && <p className="opacity-90">{p.location}</p>}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h3 className="font-bold uppercase text-[10px] mb-1 opacity-80">Skills</h3>
            <ul className="opacity-90 space-y-0.5">{(p.skills || []).map((s, i) => <li key={i}>• {s}</li>)}</ul>
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h3 className="font-bold uppercase text-[10px] mb-1 opacity-80">Certifications</h3>
            <ul className="opacity-90 space-y-0.5">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
          </div>
        </SectionWrapper>
      </div>
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-500 mb-1">{p.title}</p>
        <div className="h-0.5 mb-4" style={{ backgroundColor: color }}></div>
        <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <p className="text-xs text-gray-600 leading-relaxed mb-4">{p.summary}</p>
        </SectionWrapper>
        <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
            {(p.experience || []).map((exp, i) => (
              <div key={i} className="mb-3 text-xs">
                <p className="font-bold">{exp.title}</p>
                <p className="text-gray-500">{exp.company} • {dur(exp)}</p>
                {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
              </div>
            ))}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
            {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600">{edu.degree} — {edu.school} ({edu.year})</p>)}
          </div>
        </SectionWrapper>
      </div>
    </div>
  )
}

// 3. Milano - Modern single-column, large bold name, colored left borders
export function Milano(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px] p-8">
      <h1 className="text-3xl font-black text-gray-900 mb-1">{p.name || 'Your Name'}</h1>
      <p className="text-sm text-gray-500 mb-2">{p.title}</p>
      <div className="h-0.5 mb-4" style={{ backgroundColor: color }}></div>
      <div className="flex gap-3 text-xs text-gray-500 mb-5">
        {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
      </div>
      <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="border-l-3 pl-3 mb-5" style={{ borderColor: color }}>
          <h2 className="text-xs font-bold uppercase mb-1" style={{ color }}>Summary</h2>
          <p className="text-xs text-gray-600 leading-relaxed">{p.summary}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="border-l-3 pl-3 mb-5" style={{ borderColor: color }}>
          <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
          {(p.experience || []).map((exp, i) => (
            <div key={i} className="mb-3 text-xs">
              <p className="font-bold text-gray-900">{exp.title}</p>
              <p className="text-gray-500">{exp.company} | {dur(exp)}</p>
              {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
            </div>
          ))}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="border-l-3 pl-3 mb-5" style={{ borderColor: color }}>
          <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
          {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600">{edu.degree} — {edu.school}, {edu.year}</p>)}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="border-l-3 pl-3 mb-5" style={{ borderColor: color }}>
          <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Skills</h2>
          <div className="flex flex-wrap gap-1">{(p.skills || []).map((s, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full border border-gray-200">{s}</span>)}</div>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="border-l-3 pl-3" style={{ borderColor: color }}>
          <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Certifications</h2>
          <ul className="text-xs text-gray-600">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
        </div>
      </SectionWrapper>
    </div>
  )
}

// 4. Elegant - Centered section headings, serif feel, thin lines above/below titles
export function Elegant(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px] p-8">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-serif font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-500 italic">{p.title}</p>
        <div className="flex justify-center gap-3 mt-2 text-xs text-gray-500">
          {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
        </div>
      </div>
      <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <div className="h-px bg-gray-200 mb-1"></div>
          <h2 className="text-xs font-serif font-bold uppercase text-center tracking-widest py-1" style={{ color }}>Summary</h2>
          <div className="h-px bg-gray-200 mb-2"></div>
          <p className="text-xs text-gray-600 leading-relaxed text-center">{p.summary}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <div className="h-px bg-gray-200 mb-1"></div>
          <h2 className="text-xs font-serif font-bold uppercase text-center tracking-widest py-1" style={{ color }}>Experience</h2>
          <div className="h-px bg-gray-200 mb-2"></div>
          {(p.experience || []).map((exp, i) => (
            <div key={i} className="mb-3 text-xs">
              <p className="font-bold text-gray-900 text-center">{exp.title}</p>
              <p className="text-gray-500 text-center">{exp.company} • {dur(exp)}</p>
              {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
            </div>
          ))}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <div className="h-px bg-gray-200 mb-1"></div>
          <h2 className="text-xs font-serif font-bold uppercase text-center tracking-widest py-1" style={{ color }}>Education</h2>
          <div className="h-px bg-gray-200 mb-2"></div>
          {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600 text-center">{edu.degree} — {edu.school}, {edu.year}</p>)}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <div className="h-px bg-gray-200 mb-1"></div>
          <h2 className="text-xs font-serif font-bold uppercase text-center tracking-widest py-1" style={{ color }}>Skills</h2>
          <div className="h-px bg-gray-200 mb-2"></div>
          <p className="text-xs text-gray-600 text-center">{(p.skills || []).join(' • ')}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div>
          <div className="h-px bg-gray-200 mb-1"></div>
          <h2 className="text-xs font-serif font-bold uppercase text-center tracking-widest py-1" style={{ color }}>Certifications</h2>
          <div className="h-px bg-gray-200 mb-2"></div>
          <ul className="text-xs text-gray-600 text-center">{(p.certifications || []).map((c, i) => <li key={i}>{c}</li>)}</ul>
        </div>
      </SectionWrapper>
    </div>
  )
}

// 5. Pantheon - Centered name/summary at top, two-column body
export function Pantheon(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px] p-8">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-500">{p.title}</p>
        <div className="flex justify-center gap-3 mt-1 text-xs text-gray-500">
          {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
        </div>
      </div>
      <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <p className="text-xs text-gray-600 text-center leading-relaxed mb-4">{p.summary}</p>
      </SectionWrapper>
      <div className="h-0.5 mb-4" style={{ backgroundColor: color }}></div>
      <div className="flex gap-6">
        <div className="flex-1">
          <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div>
              <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
              {(p.experience || []).map((exp, i) => (
                <div key={i} className="mb-3 text-xs">
                  <p className="font-bold">{exp.title}</p>
                  <p className="text-gray-500">{exp.company} • {dur(exp)}</p>
                  {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                </div>
              ))}
            </div>
          </SectionWrapper>
        </div>
        <div className="w-[180px] flex-shrink-0">
          <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Skills</h2>
              <ul className="text-xs text-gray-600 space-y-0.5">{(p.skills || []).map((s, i) => <li key={i}>• {s}</li>)}</ul>
            </div>
          </SectionWrapper>
          <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
              {(p.education || []).map((edu, i) => <div key={i} className="text-xs text-gray-600 mb-1"><p className="font-medium">{edu.degree}</p><p>{edu.school}, {edu.year}</p></div>)}
            </div>
          </SectionWrapper>
          <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div>
              <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Certifications</h2>
              <ul className="text-xs text-gray-600 space-y-0.5">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
            </div>
          </SectionWrapper>
        </div>
      </div>
    </div>
  )
}

// 6. Clean - Two-column with wider colored left sidebar, photo placeholder
export function Clean(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="flex min-h-[900px]">
      <div className="w-[220px] flex-shrink-0 p-5 text-white text-xs" style={{ backgroundColor: color }}>
        <div className="w-20 h-20 bg-white/20 rounded-full mx-auto mb-4"></div>
        <SectionWrapper sectionKey="heading" label="Contact" hovered={hover === 'heading'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h3 className="font-bold uppercase text-[10px] mb-1 opacity-80">Contact</h3>
            {p.email && <p className="opacity-90">{p.email}</p>}
            {p.phone && <p className="opacity-90">{p.phone}</p>}
            {p.location && <p className="opacity-90">{p.location}</p>}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h3 className="font-bold uppercase text-[10px] mb-1 opacity-80">Summary</h3>
            <p className="opacity-90 leading-relaxed">{p.summary}</p>
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h3 className="font-bold uppercase text-[10px] mb-1 opacity-80">Skills</h3>
            <ul className="opacity-90 space-y-0.5">{(p.skills || []).map((s, i) => <li key={i}>• {s}</li>)}</ul>
          </div>
        </SectionWrapper>
      </div>
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{p.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-500 mb-4">{p.title}</p>
        <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
            {(p.experience || []).map((exp, i) => (
              <div key={i} className="mb-3 text-xs">
                <p className="font-bold">{exp.title}</p>
                <p className="text-gray-500">{exp.company} • {dur(exp)}</p>
                {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
              </div>
            ))}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div className="mb-4">
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
            {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600">{edu.degree} — {edu.school}, {edu.year}</p>)}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Certifications</h2>
            <ul className="text-xs text-gray-600">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
          </div>
        </SectionWrapper>
      </div>
    </div>
  )
}

// 7. Slate - Two-column with gray shading on left, colored accent line at top
export function Slate(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px]">
      <div className="h-1.5" style={{ backgroundColor: color }}></div>
      <div className="flex">
        <div className="w-[190px] flex-shrink-0 bg-gray-100 p-5 text-xs">
          <SectionWrapper sectionKey="heading" label="Contact" hovered={hover === 'heading'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div className="mb-5">
              <h3 className="font-bold uppercase text-[10px] mb-2" style={{ color }}>Contact</h3>
              {p.email && <p className="text-gray-600">{p.email}</p>}
              {p.phone && <p className="text-gray-600">{p.phone}</p>}
              {p.location && <p className="text-gray-600">{p.location}</p>}
            </div>
          </SectionWrapper>
          <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div className="mb-5">
              <h3 className="font-bold uppercase text-[10px] mb-2" style={{ color }}>Skills</h3>
              <ul className="text-gray-600 space-y-0.5">{(p.skills || []).map((s, i) => <li key={i}>• {s}</li>)}</ul>
            </div>
          </SectionWrapper>
          <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div>
              <h3 className="font-bold uppercase text-[10px] mb-2" style={{ color }}>Certifications</h3>
              <ul className="text-gray-600 space-y-0.5">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
            </div>
          </SectionWrapper>
        </div>
        <div className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
          <p className="text-sm text-gray-500 mb-4">{p.title}</p>
          <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <p className="text-xs text-gray-600 leading-relaxed mb-4">{p.summary}</p>
          </SectionWrapper>
          <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
              {(p.experience || []).map((exp, i) => (
                <div key={i} className="mb-3 text-xs">
                  <p className="font-bold">{exp.title}</p>
                  <p className="text-gray-500">{exp.company} • {dur(exp)}</p>
                  {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                </div>
              ))}
            </div>
          </SectionWrapper>
          <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
            <div>
              <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
              {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600">{edu.degree} — {edu.school}, {edu.year}</p>)}
            </div>
          </SectionWrapper>
        </div>
      </div>
    </div>
  )
}

// 8. Paramount - Photo template, top section with colored background, single column body
export function Paramount(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px]">
      <div className="flex items-center gap-5 p-6 text-white" style={{ backgroundColor: color }}>
        <div className="w-20 h-20 bg-white/20 rounded-full flex-shrink-0"></div>
        <div>
          <h1 className="text-2xl font-bold">{p.name || 'Your Name'}</h1>
          <p className="text-sm opacity-80">{p.title}</p>
          <div className="flex gap-3 mt-1 text-xs opacity-70">
            {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
          </div>
        </div>
      </div>
      <div className="p-6 space-y-4">
        <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-1" style={{ color }}>Summary</h2>
            <p className="text-xs text-gray-600 leading-relaxed">{p.summary}</p>
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
            {(p.experience || []).map((exp, i) => (
              <div key={i} className="mb-3 text-xs">
                <div className="flex justify-between"><span className="font-bold">{exp.title}</span><span className="text-gray-500">{dur(exp)}</span></div>
                <p className="text-gray-600">{exp.company}{exp.city ? `, ${exp.city}` : ''}</p>
                {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
              </div>
            ))}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
            {(p.education || []).map((edu, i) => <p key={i} className="text-xs text-gray-600">{edu.degree} — {edu.school}, {edu.year}</p>)}
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Skills</h2>
            <div className="flex flex-wrap gap-1">{(p.skills || []).map((s, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: color, color }}>{s}</span>)}</div>
          </div>
        </SectionWrapper>
        <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <div>
            <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Certifications</h2>
            <ul className="text-xs text-gray-600">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
          </div>
        </SectionWrapper>
      </div>
    </div>
  )
}

// 9. Contemporary - Colored top bar, two-column: left experience, right sidebar
export function Contemporary(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px]">
      <div className="h-3" style={{ backgroundColor: color }}></div>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-500">{p.title}</p>
        <div className="flex gap-3 mt-1 text-xs text-gray-500 mb-4">
          {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
        </div>
        <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
          <p className="text-xs text-gray-600 leading-relaxed mb-4">{p.summary}</p>
        </SectionWrapper>
        <div className="flex gap-6">
          <div className="flex-1">
            <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
              <div>
                <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Experience</h2>
                {(p.experience || []).map((exp, i) => (
                  <div key={i} className="mb-3 text-xs">
                    <p className="font-bold">{exp.title}</p>
                    <p className="text-gray-500">{exp.company} • {dur(exp)}</p>
                    {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
                  </div>
                ))}
              </div>
            </SectionWrapper>
          </div>
          <div className="w-[170px] flex-shrink-0">
            <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
              <div className="mb-4">
                <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Skills</h2>
                <ul className="text-xs text-gray-600 space-y-0.5">{(p.skills || []).map((s, i) => <li key={i}>• {s}</li>)}</ul>
              </div>
            </SectionWrapper>
            <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
              <div className="mb-4">
                <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Education</h2>
                {(p.education || []).map((edu, i) => <div key={i} className="text-xs text-gray-600 mb-1"><p className="font-medium">{edu.degree}</p><p>{edu.school}</p></div>)}
              </div>
            </SectionWrapper>
            <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
              <div>
                <h2 className="text-xs font-bold uppercase mb-2" style={{ color }}>Certifications</h2>
                <ul className="text-xs text-gray-600 space-y-0.5">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
              </div>
            </SectionWrapper>
          </div>
        </div>
      </div>
    </div>
  )
}

// 10. Professional - ATS-friendly, single column, colored underline on name
export function Professional(props: Props) {
  const { p, hover, setHover, onEdit, onDelete, color } = useProps(props)
  return (
    <div className="min-h-[900px] p-8">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <div className="h-0.5 w-20 mt-1 mb-2" style={{ backgroundColor: color }}></div>
        <p className="text-sm text-gray-600">{p.title}</p>
        <div className="flex gap-3 mt-1 text-xs text-gray-500">
          {p.email && <span>{p.email}</span>}{p.phone && <span>• {p.phone}</span>}{p.location && <span>• {p.location}</span>}
        </div>
      </div>
      <SectionWrapper sectionKey="summary" label="Summary" hovered={hover === 'summary'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <h2 className="text-sm font-bold uppercase mb-1" style={{ color }}>Summary</h2>
          <p className="text-xs text-gray-600 leading-relaxed">{p.summary}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="experience" label="Experience" hovered={hover === 'experience'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <h2 className="text-sm font-bold uppercase mb-2" style={{ color }}>Experience</h2>
          {(p.experience || []).map((exp, i) => (
            <div key={i} className="mb-3 text-xs">
              <div className="flex justify-between"><span className="font-bold text-gray-900">{exp.title}</span><span className="text-gray-500">{dur(exp)}</span></div>
              <p className="text-gray-600">{exp.company}{exp.city ? `, ${exp.city}` : ''}</p>
              {exp.bullets && <ul className="mt-1 list-disc list-inside text-gray-600">{exp.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>}
            </div>
          ))}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="education" label="Education" hovered={hover === 'education'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <h2 className="text-sm font-bold uppercase mb-2" style={{ color }}>Education</h2>
          {(p.education || []).map((edu, i) => (
            <div key={i} className="text-xs mb-1">
              <span className="font-medium">{edu.degree}</span> — {edu.school}, {edu.year}
            </div>
          ))}
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="skills" label="Skills" hovered={hover === 'skills'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div className="mb-5">
          <h2 className="text-sm font-bold uppercase mb-2" style={{ color }}>Skills</h2>
          <p className="text-xs text-gray-600">{(p.skills || []).join(' • ')}</p>
        </div>
      </SectionWrapper>
      <SectionWrapper sectionKey="certifications" label="Certifications" hovered={hover === 'certifications'} onHover={setHover} onEdit={onEdit} onDelete={onDelete}>
        <div>
          <h2 className="text-sm font-bold uppercase mb-2" style={{ color }}>Certifications</h2>
          <ul className="text-xs text-gray-600">{(p.certifications || []).map((c, i) => <li key={i}>• {c}</li>)}</ul>
        </div>
      </SectionWrapper>
    </div>
  )
}
