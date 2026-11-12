
import { BrowserRouter, Routes, Route } from 'react-router'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Courses from './pages/Courses'
import StudyChat from './pages/StudyChat'
import Quizzes from './pages/Quizzes'
import CourseDetails from './pages/CourseDetails'

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />

        <main className="flex-1 min-w-0 p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/chat" element={<StudyChat />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/courses/:courseId" element={<CourseDetails />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
