import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  Upload,
  FileText,
  Trash2,
  ExternalLink,
} from 'lucide-react'

import { type Course } from '../services/courseService'

import {
  getDocuments,
  saveDocument,
  deleteDocument,
  type CourseDocument,
} from '../services/documentStorage'

const API_URL = 'http://127.0.0.1:8000/api/courses/'

export default function CourseDetails() {
  const { courseId } = useParams<{ courseId: string }>()

  const [course, setCourse] = useState<Course | null>(null)
  const [documents, setDocuments] = useState<CourseDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  // Load course from Django and documents from IndexedDB
  useEffect(() => {
    if (!courseId) {
      setError('Invalid course ID.')
      setLoading(false)
      return
    }

    let active = true

    async function loadCourse() {
      try {
        setLoading(true)
        setError('')

        // Fetch course data from Django
        const response = await fetch(`${API_URL}${courseId}/`)

        if (!response.ok) {
          throw new Error('Course not found.')
        }

        const courseData: Course = await response.json()

        // Fetch documents from IndexedDB
        const documentData = await getDocuments(courseId!)

        if (active) {
          setCourse(courseData)
          setDocuments(documentData)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load course.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCourse()

    return () => {
      active = false
    }
  }, [courseId])

  // Upload PDF files to IndexedDB
  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || [])

    if (!courseId || files.length === 0) return

    setError('')
    setUploading(true)

    try {
      for (const file of files) {
        if (
          file.type !== 'application/pdf' &&
          !file.name.toLowerCase().endsWith('.pdf')
        ) {
          throw new Error('Only PDF files are allowed.')
        }

        if (file.size > 10 * 1024 * 1024) {
          throw new Error('Maximum file size is 10 MB.')
        }

        const newDocument: CourseDocument = {
          id: crypto.randomUUID(),
          courseId,
          name: file.name,
          size: file.size,
          uploadedAt: new Date().toISOString(),
          file,
        }

        await saveDocument(newDocument)
      }

      // Refresh document list
      const updatedDocuments = await getDocuments(courseId)
      setDocuments(updatedDocuments)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Upload failed.'
      )
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  // Delete document
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this document?'
    )

    if (!confirmed) return

    setError('')

    try {
      await deleteDocument(id)

      setDocuments(prev =>
        prev.filter(document => document.id !== id)
      )
    } catch {
      setError('Could not delete document.')
    }
  }

  // Open PDF in a new browser tab
  function handleOpen(document: CourseDocument) {
    const url = URL.createObjectURL(document.file)

    const newTab = window.open(url, '_blank')

    if (!newTab) {
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = document.name
      anchor.click()
    }

    // Free the temporary URL after one minute
    setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 60000)
  }

  // Format file size
  function formatSize(bytes: number) {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB'
  }

  // Loading state
  if (loading) {
    return (
      <div className="text-slate-500">
        Loading course...
      </div>
    )
  }

  // Course not found
  if (!course) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Course not found
        </h1>

        {error && (
          <p className="text-red-600">{error}</p>
        )}

        <Link
          to="/courses"
          className="text-indigo-600 hover:text-indigo-700"
        >
          Back to courses
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">

      {/* Course header */}
      <div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-5"
        >
          <ArrowLeft size={18} />
          Back to courses
        </Link>

        <h1 className="text-3xl font-bold text-slate-900">
          {course.name}
        </h1>

        <p className="text-slate-500 mt-2">
          {course.description || 'No description provided.'}
        </p>
      </div>

      {/* Upload section */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-2">
          Study Materials
        </h2>

        <p className="text-slate-500 text-sm mb-5">
          Upload PDF documents for this course.
        </p>

        <label
          className={`inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg ${
            uploading
              ? 'opacity-50 cursor-not-allowed'
              : 'cursor-pointer'
          }`}
        >
          <Upload size={19} />
          {uploading ? 'Uploading...' : 'Upload PDF'}

          <input
            type="file"
            accept=".pdf,application/pdf"
            multiple
            disabled={uploading}
            onChange={handleUpload}
            className="hidden"
          />
        </label>

        {error && (
          <p
            className="mt-4 text-red-600 text-sm"
            role="alert"
          >
            {error}
          </p>
        )}
      </section>

      {/* Documents section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            Your Documents
          </h2>

          <span className="text-slate-500 text-sm">
            {documents.length} files
          </span>
        </div>

        {documents.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center">
            <FileText
              size={40}
              className="mx-auto text-slate-400 mb-4"
            />

            <h3 className="font-semibold">
              No documents yet
            </h3>

            <p className="text-slate-500 text-sm mt-2">
              Upload your first PDF to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map(document => (
              <div
                key={document.id}
                className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-4"
              >
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-lg">
                  <FileText size={22} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">
                    {document.name}
                  </h3>

                  <p className="text-slate-500 text-sm">
                    {formatSize(document.size)}
                    {' · '}
                    {new Date(
                      document.uploadedAt
                    ).toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => handleOpen(document)}
                  title="Open PDF"
                  aria-label={`Open ${document.name}`}
                  className="text-slate-500 hover:text-indigo-600 cursor-pointer"
                >
                  <ExternalLink size={20} />
                </button>

                <button
                  onClick={() => handleDelete(document.id)}
                  title="Delete PDF"
                  aria-label={`Delete ${document.name}`}
                  className="text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
