import { useQuery } from '@tanstack/react-query'
import api from '../../../lib/api'

export default function Dashboard() {
  const { data: jobs } = useQuery({ queryKey: ['jobs'], queryFn: () => api.get('/jobs?limit=5').then((r) => r.data) })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-500">Total Jobs</p><p className="text-3xl font-bold">{jobs?.length ?? 0}</p></div>
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-500">High Match (80+)</p><p className="text-3xl font-bold">{jobs?.filter((j: { match_score: number }) => j.match_score >= 80).length ?? 0}</p></div>
        <div className="bg-white p-6 rounded-lg shadow"><p className="text-gray-500">Applied</p><p className="text-3xl font-bold">{jobs?.filter((j: { status: string }) => j.status === 'APPLIED').length ?? 0}</p></div>
      </div>
      <h2 className="text-lg font-semibold mb-3">Recent Top Matches</h2>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Company</th><th className="px-4 py-3">Score</th></tr></thead>
          <tbody>{jobs?.map((j: { id: number; job_title: string; company_name: string; match_score: number }) => (
            <tr key={j.id} className="border-t"><td className="px-4 py-3">{j.job_title}</td><td className="px-4 py-3">{j.company_name}</td><td className="px-4 py-3 font-semibold">{j.match_score}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
