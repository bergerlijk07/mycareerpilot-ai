import { useQuery } from '@tanstack/react-query'
import api from '../../../lib/api'

export default function Jobs() {
  const { data: jobs, isLoading } = useQuery({ queryKey: ['jobs'], queryFn: () => api.get('/jobs').then((r) => r.data) })

  if (isLoading) return <p>Loading...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Jobs</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Company</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Status</th></tr></thead>
          <tbody>{jobs?.map((j: { id: number; job_title: string; company_name: string; location: string; match_score: number; status: string }) => (
            <tr key={j.id} className="border-t hover:bg-gray-50"><td className="px-4 py-3">{j.job_title}</td><td className="px-4 py-3">{j.company_name}</td><td className="px-4 py-3">{j.location}</td><td className="px-4 py-3 font-semibold">{j.match_score}</td><td className="px-4 py-3"><span className="text-xs px-2 py-1 rounded bg-indigo-100 text-indigo-700">{j.status}</span></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
