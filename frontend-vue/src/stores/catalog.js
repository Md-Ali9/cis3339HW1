
import { defineStore } from 'pinia'
import { ref } from 'vue'

const API = 'http://localhost:3000'

export const useCatalogStore = defineStore('catalog', () => {
  const students = ref([])
  const courses = ref([])
  const loading = ref(false)
  const error = ref('')

  async function loadStudents() {
    const response = await fetch(`${API}/students`)

    if (!response.ok) {
      throw new Error('Failed to load students')
    }

    students.value = await response.json()
  }

  async function loadCourses() {
    const response = await fetch(`${API}/courses`)

    if (!response.ok) {
      throw new Error('Failed to load courses')
    }

    courses.value = await response.json()
  }

  async function loadAll() {
    loading.value = true
    error.value = ''

    try {
      await Promise.all([
        loadStudents(),
        loadCourses()
      ])
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    students,
    courses,
    loading,
    error,
    loadStudents,
    loadCourses,
    loadAll
  }
})
