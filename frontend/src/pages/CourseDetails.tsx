import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useParams } from 'react-router'

import {
  ArrowLeft,
  Upload,
  FileText,
  Trash2,
  ExternalLink,
} from 'lucide-react'

import type { Course } from '../services/courseService'

import {
  getDocuments,
  uploadDocument,
  deleteDocument,
  type CourseDocument,
} from '../services/documentService'

const COURSE_API = 'http://127.0.0.1:8000/api/courses/'

export default function CourseDetails() {
  const { courseId } = useParams<{ courseId: string }>()

  const [course, setCourse] = useState<Course | null>(null)
  const [documents, setDocuments] = useState<CourseDocument[]>([])

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  // Load course and its documents from Django
  useEffect(() => {
    if (!courseId) {
      setLoading(false)
      setError('Invalid course ID.')
      return
    }

    let active = true

    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${COURSE_API}${courseId}/`
        )

        if (!response.ok) {
          throw new Error('Could not load course.')
        }

        const courseData: Course = await response.json()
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
              : 'Loading failed.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [courseId])

  // Upload PDFs to Django
  async function handleUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files || [])

    if (!courseId || files.length === 0) return

    setUploading(true)
    setError('')

    try {
      for (const file of files) {
        if (!file.name.toLowerCase().endsWith('.pdf')) {
          throw new Error('Only PDF files are allowed.')
        }

        if (file.size > 10 * 1024 * 1024) {
          throw new Error('Maximum file size is 10 MB.')
        }

        await uploadDocument(courseId, file)
      }

      const updatedDocuments = await getDocuments(courseId)
      setDocuments(updatedDocuments)
    } catch (err) {
      // Refresh even if some uploads were successful
      try {
        setDocuments(await getDocuments(courseId))
      } catch {
        // Keep the previous list if refreshing fails
      }

      setError(
        err instanceof Error ? err.message : 'Upload failed.'
      )
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  // Delete a document through Django
  async function handleDelete(id: string) {
    if (!window.confirm('Delete this document?')) return

    setError('')

    try {
      await deleteDocument(id)

      setDocuments(prev =>
        prev.filter(doc => doc.id !== id)
      )
    } catch {
      setError('Could not delete document.')
    }
  }

  function handleOpen(document: CourseDocument) {
    window.open(document.file, '_blank', 'noopener,noreferrer')
  }

  function formatSize(bytes: number) {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB'
  }

  if (loading) {
    return (
      <p className="text-slate-500">
        Loading course...
      </p>
    )
  }

  if (!course) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">
          Course not found
        </h1>

        {error && (
          <p className="text-red-600">{error}</p>
        )}

        <Link
          to="/courses"
          className="text-indigo-600"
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
          className={`inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-lg ${
            uploading
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-indigo-700 cursor-pointer'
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
          <p className="mt-4 text-red-600 text-sm" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Document list */}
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
            {documents.map(doc => (
              <div
                key={doc.id}
                className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-4"
              >
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-lg">
                  <FileText size={22} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">
                    {doc.name}
                  </h3>

                  <p className="text-slate-500 text-sm">
                    {formatSize(doc.size)}
                    {' · '}
                    {new Date(
                      doc.uploaded_at
                    ).toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => handleOpen(doc)}
                  title="Open PDF"
                  aria-label={`Open ${doc.name}`}
                  className="text-slate-500 hover:text-indigo-600 cursor-pointer"
                >
                  <ExternalLink size={20} />
                </button>

                <button
                  onClick={() => handleDelete(doc.id)}
                  title="Delete PDF"
                  aria-label={`Delete ${doc.name}`}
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
