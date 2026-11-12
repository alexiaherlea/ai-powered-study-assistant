import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'

import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  type Course,
} from '../services/courseService'

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    let active = true

    getCourses()
      .then(data => {
        if (active) setCourses(data)
      })
      .catch(() => {
        if (active) {
          setError('Could not load courses. Is Django running?')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function resetForm() {
    setName('')
    setDescription('')
    setEditingId(null)
    setShowForm(false)
  }

  function handleEdit(course: Course) {
    setEditingId(course.id)
    setName(course.name)
    setDescription(course.description)
    setShowForm(true)
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim() || saving) return

    setSaving(true)
    setError('')

    const data = {
      name: name.trim(),
      description: description.trim(),
    }

    try {
      if (editingId) {
        const updated = await updateCourse(editingId, data)

        setCourses(prev =>
          prev.map(course =>
            course.id === editingId ? updated : course
          )
        )
      } else {
        const created = await createCourse(data)
        setCourses(prev => [created, ...prev])
      }

      resetForm()
    } catch {
      setError('Could not save course. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this course?')) return

    setError('')

    try {
      await deleteCourse(id)
      setCourses(prev =>
        prev.filter(course => course.id !== id)
      )
    } catch {
      setError('Could not delete course.')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            My Courses
          </h1>
          <p className="text-slate-500 mt-2">
            Organize your subjects and learning materials.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-lg cursor-pointer"
        >
          <Plus size={20} />
          New Course
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-4"
        >
          {error}
        </p>
      )}

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-semibold">
              {editingId ? 'Edit Course' : 'Create New Course'}
            </h2>

            <button onClick={resetForm} aria-label="Close form">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="course-name"
                className="block text-sm font-medium mb-2"
              >
                Course Name
              </label>

              <input
                id="course-name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                maxLength={100}
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Software Engineering"
              />
            </div>

            <div>
              <label
                htmlFor="course-description"
                className="block text-sm font-medium mb-2"
              >
                Description
              </label>

              <textarea
                id="course-description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="What will you study?"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg cursor-pointer"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Create Course'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="border border-slate-300 px-5 py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading courses...</p>
      ) : courses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <BookOpen
            size={40}
            className="mx-auto text-slate-400 mb-4"
          />
          <h2 className="font-semibold text-lg">
            No courses yet
          </h2>
          <p className="text-slate-500 mt-2">
            Create your first course to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map(course => (
            <div
              key={course.id}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-lg">
                  <BookOpen size={24} />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(course)}
                    aria-label={`Edit ${course.name}`}
                    className="p-2 text-slate-500 hover:text-indigo-600 cursor-pointer"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => handleDelete(course.id)}
                    aria-label={`Delete ${course.name}`}
                    className="p-2 text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <h3 className="text-lg font-semibold mt-5">
                {course.name}
              </h3>

              <p className="text-slate-500 text-sm mt-2 min-h-12">
                {course.description || 'No description provided.'}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <Link
                  to={`/courses/${course.id}`}
                  className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                >
                  Open Course →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
