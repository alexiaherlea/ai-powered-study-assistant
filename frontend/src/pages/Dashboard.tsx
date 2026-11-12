import { BookOpen, ClipboardList, TrendingUp } from 'lucide-react'

const stats = [
  { title: 'My Courses', value: '3', icon: BookOpen },
  { title: 'Quizzes Completed', value: '8', icon: ClipboardList },
  { title: 'Average Score', value: '85%', icon: TrendingUp },
]

const courses = [
  { name: 'Software Engineering', progress: 65 },
  { name: 'Databases', progress: 40 },
  { name: 'Artificial Intelligence', progress: 80 },
]

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Dashboard
        </h1>
        <p className="text-slate-500 mt-2">
          Welcome back! Here's your learning overview.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map(({ title, value, icon: Icon }) => (
          <div key={title} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <Icon className="text-indigo-600 mb-4" size={26} />
            <p className="text-slate-500 text-sm">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Your Courses</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {courses.map((course) => (
            <div key={course.name} className="bg-white rounded-xl p-6 border border-slate-200">
              <h3 className="font-semibold mb-4">{course.name}</h3>
              <div className="flex justify-between text-sm text-slate-500 mb-2">
                <span>Progress</span>
                <span>{course.progress}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full">
                <div
                  className="h-2 bg-indigo-600 rounded-full"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
