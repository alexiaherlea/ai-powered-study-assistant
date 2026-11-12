const API_URL = 'http://127.0.0.1:8000/api/courses/'

export type Course = {
  id: string
  name: string
  description: string
  created_at: string
}

export type CourseInput = {
  name: string
  description: string
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  return response.json()
}

export async function getCourses(): Promise<Course[]> {
  const response = await fetch(API_URL)
  return handleResponse(response)
}

export async function createCourse(
  data: CourseInput
): Promise<Course> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  return handleResponse(response)
}

export async function updateCourse(
  id: string,
  data: CourseInput
): Promise<Course> {
  const response = await fetch(`${API_URL}${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  return handleResponse(response)
}

export async function deleteCourse(id: string): Promise<void> {
  const response = await fetch(`${API_URL}${id}/`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(`Delete failed: ${response.status}`)
  }
}
