
const API_URL = 'http://127.0.0.1:8000/api/documents/'

export type CourseDocument = {
  id: string
  course: string
  file: string
  name: string
  size: number
  uploaded_at: string
}

async function checkResponse(response: Response) {
  if (!response.ok) {
    const message = await response.text()
    throw new Error(`API error ${response.status}: ${message}`)
  }

  return response.json()
}

// Get all documents associated with a course
export async function getDocuments(
  courseId: string
): Promise<CourseDocument[]> {
  const response = await fetch(
    `${API_URL}?course=${encodeURIComponent(courseId)}`
  )

  return checkResponse(response)
}

// Upload a PDF to Django
export async function uploadDocument(
  courseId: string,
  file: File
): Promise<CourseDocument> {
  const formData = new FormData()

  formData.append('course', courseId)
  formData.append('file', file)

  const response = await fetch(API_URL, {
    method: 'POST',
    body: formData,
  })

  return checkResponse(response)
}

// Delete a document from Django
export async function deleteDocument(
  id: string
): Promise<void> {
  const response = await fetch(`${API_URL}${id}/`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(`Delete failed: ${response.status}`)
  }
}
