
import { openDB } from 'idb'

export type CourseDocument = {
  id: string
  courseId: string
  name: string
  size: number
  uploadedAt: string
  file: Blob
}

const dbPromise = openDB('study-assistant', 1, {
  upgrade(db) {
    const store = db.createObjectStore('documents', {
      keyPath: 'id',
    })

    store.createIndex('by-course', 'courseId')
  },
})

export async function getDocuments(courseId: string) {
  const db = await dbPromise
  return db.getAllFromIndex('documents', 'by-course', courseId) as Promise<CourseDocument[]>
}

export async function saveDocument(document: CourseDocument) {
  const db = await dbPromise
  await db.put('documents', document)
}

export async function deleteDocument(id: string) {
  const db = await dbPromise
  await db.delete('documents', id)
}

export async function deleteCourseDocuments(courseId: string) {
  const documents = await getDocuments(courseId)
  const db = await dbPromise
  const tx = db.transaction('documents', 'readwrite')

  for (const document of documents) {
    await tx.store.delete(document.id)
  }

  await tx.done
}
