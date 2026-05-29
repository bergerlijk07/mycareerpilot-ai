import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../../lib/api'

export default function Resumes() {
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [parsing, setParsing] = useState(false)

  const { data: resumes = [], isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: async () => {
      const r = await api.get('/resumes')
      return Array.isArray(r.data) ? r.data : []
    },
  })

  const upload = useMutation({
    mutationFn: async (file: File) => {
      setParsing(true)
      const fd = new FormData()
      fd.append('file', file)
      return api.post('/resumes/upload', fd)
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] })
      setParsing(false)
      navigate(`/dashboard/resumes/${res.data.id}/review`)
    },
    onError: () => setParsing(false),
  })

  const deleteResume = useMutation({
    mutationFn: (resumeId: number) => api.delete(`/resumes/${resumeId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) upload.mutate(file)
    e.target.value = ''
  }

  if (isLoading) return <p>Loading...</p>

  // Parsing progress overlay
  if (parsing) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="w-16 h-16 border-4 border-indigo-200 rounded-full"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Analyzing your resume...</h2>
          <p className="text-gray-500 text-sm mb-6">Our AI is extracting your experience, skills, and education</p>
          <div className="space-y-3 text-left">
            {['Extracting text from document', 'Identifying sections', 'Parsing experience & education', 'Extracting skills & certifications'].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${i < 2 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                  {i < 2 ? '✓' : <span className="w-2 h-2 bg-gray-300 rounded-full"></span>}
                </div>
                <span className={`text-sm ${i < 2 ? 'text-gray-700' : 'text-gray-400'}`}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Resumes</h1>
      <input type="file" ref={fileRef} accept=".pdf,.docx" onChange={handleFileChange} className="hidden" />
      {resumes.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <span className="text-5xl block mb-4">📄</span>
          <h3 className="text-lg font-semibold text-gray-900">No resumes uploaded</h3>
          <p className="text-gray-500 mt-2 text-sm max-w-md mx-auto">Upload your resume and our AI will automatically extract all sections — experience, education, skills, and more.</p>
          <button onClick={() => fileRef.current?.click()} className="mt-6 bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition">+ Upload Resume</button>
        </div>
      ) : (
        <div>
          <button onClick={() => fileRef.current?.click()} className="mb-4 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">+ Upload Resume</button>
          <div className="grid gap-4">
            {resumes.map((r: { id: number; file_name: string; is_primary: boolean; created_at: string; candidate_profile: Record<string, unknown> | null }) => (
              <div key={r.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center hover:shadow-md border border-transparent hover:border-indigo-200 transition-all">
                <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => navigate(`/dashboard/resumes/${r.id}`)}>
                  <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">📄</div>
                  <div>
                    <p className="font-medium">{r.file_name}</p>
                    <p className="text-sm text-gray-500">{new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {r.candidate_profile && <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">AI Parsed</span>}
                  {r.is_primary && <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded">Primary</span>}
                  <button onClick={(e) => { e.stopPropagation(); if (confirm('Delete this resume?')) deleteResume.mutate(r.id) }} className="ml-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition">🗑️</button>
                  <span className="text-gray-400 text-sm cursor-pointer" onClick={() => navigate(`/dashboard/resumes/${r.id}`)}>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
