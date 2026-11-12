import { NavLink } from 'react-router'
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  ClipboardList,
  GraduationCap,
} from 'lucide-react'

const menu = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'My Courses', path: '/courses', icon: BookOpen },
  { name: 'Study Chat', path: '/chat', icon: MessageSquare },
  { name: 'Quizzes', path: '/quizzes', icon: ClipboardList },
]

export default function Sidebar() {
  return (
    <aside className="w-60 min-h-screen bg-slate-900 text-white p-5">
      <div className="flex items-center gap-2 mb-10">
        <GraduationCap size={28} />
        <h1 className="text-xl font-bold">Study Assistant</h1>
      </div>

      <nav className="space-y-2">
        {menu.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg transition ${
                isActive
                  ? 'bg-indigo-600'
                  : 'text-slate-300 hover:bg-slate-800'
              }`
            }
          >
            <Icon size={20} />
            {name}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
