import { Routes, Route, Navigate } from 'react-router-dom'
import { useAppSelector } from './store'
import Home from './features/home/components/Home'
import Login from './features/auth/components/Login'
import Signup from './features/auth/components/Signup'
import AuthCallback from './features/auth/components/AuthCallback'
import GetStarted from './features/home/components/GetStarted'
import Onboarding from './features/onboarding/components/Onboarding'
import Dashboard from './features/dashboard/components/Dashboard'
import Jobs from './features/jobs/components/Jobs'
import Resumes from './features/resumes/components/Resumes'
import ResumeDetail from './features/resumes/components/ResumeDetail'
import ResumeEdit from './features/resumes/components/ResumeEdit'
import ResumeReview from './features/resumes/components/ResumeReview'
import ApplicationKit from './features/jobs/components/ApplicationKit'
import Criteria from './features/criteria/components/Criteria'
import Layout from './features/dashboard/components/Layout'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAppSelector((s) => s.auth.token)
  return token ? <>{children}</> : <Navigate to="/login" />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/get-started" element={<GetStarted />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="resumes" element={<Resumes />} />
        <Route path="resumes/:id" element={<ResumeDetail />} />
        <Route path="resumes/:id/review" element={<ResumeReview />} />
        <Route path="resumes/:id/edit" element={<ResumeEdit />} />
        <Route path="application-kit" element={<ApplicationKit />} />
        <Route path="criteria" element={<Criteria />} />
      </Route>
    </Routes>
  )
}
