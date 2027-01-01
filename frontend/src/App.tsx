import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useStore } from '@/store/StoreContext'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Planner from '@/pages/Planner'
import Subjects from '@/pages/Subjects'
import SubjectDetail from '@/pages/SubjectDetail'
import Roadmap from '@/pages/Roadmap'
import Teacher from '@/pages/Teacher'
import Practice from '@/pages/Practice'
import TimerPage from '@/pages/TimerPage'
import Revision from '@/pages/Revision'
import Exams from '@/pages/Exams'
import Projects from '@/pages/Projects'
import Library from '@/pages/Library'
import Analytics from '@/pages/Analytics'
import Career from '@/pages/Career'
import Settings from '@/pages/Settings'

function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, ready } = useStore()
  const location = useLocation()
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-2xl border-4 border-brand-500/30 border-t-brand-500" />
          <p className="text-sm font-semibold text-slate-400">Loading StudyOS…</p>
        </div>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="planner" element={<Planner />} />
        <Route path="subjects" element={<Subjects />} />
        <Route path="subjects/:subjectId" element={<SubjectDetail />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="teacher" element={<Teacher />} />
        <Route path="practice" element={<Practice />} />
        <Route path="timer" element={<TimerPage />} />
        <Route path="revision" element={<Revision />} />
        <Route path="exams" element={<Exams />} />
        <Route path="projects" element={<Projects />} />
        <Route path="library" element={<Library />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="career" element={<Career />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
