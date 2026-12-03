
<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCatalogStore } from '../stores/catalog'
import StatusMessage from '../components/StatusMessage.vue'

// Connect to shared Pinia store
const catalog = useCatalogStore()
const { courses } = storeToRefs(catalog)

// Form fields
const courseId = ref('')
const courseName = ref('')

// Status messages
const message = ref('')
const messageType = ref('success')
const loading = ref(false)
const deletingId = ref('')

const API = 'http://localhost:3000'

// Display success or error messages
function showMessage(text, type = 'success') {
  message.value = text
  messageType.value = type
}

// Load courses through Pinia
async function loadCourses() {
  try {
    await catalog.loadCourses()
  } catch (error) {
    console.error(error)
    showMessage('Unable to load courses.', 'error')
  }
}

// Add a new course
async function addCourse() {
  if (!courseId.value.trim() || !courseName.value.trim()) {
    showMessage('Please fill in all fields.', 'error')
    return
  }

  loading.value = true
  message.value = ''

  try {
    const response = await fetch(`${API}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        courseId: courseId.value.trim(),
        courseName: courseName.value.trim(),
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      showMessage(data.error || 'Failed to add course.', 'error')
      return
    }

    courseId.value = ''
    courseName.value = ''

    await catalog.loadCourses()

    showMessage('Course added successfully!')
  } catch (error) {
    console.error(error)
    showMessage('Cannot connect to the Courses API.', 'error')
  } finally {
    loading.value = false
  }
}

// Delete an existing course
async function deleteCourse(id) {
  const confirmed = window.confirm(
    `Are you sure you want to delete course ${id}?`
  )

  if (!confirmed) return

  deletingId.value = id
  message.value = ''

  try {
    const response = await fetch(
      `${API}/courses/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    )

    if (!response.ok) {
      const data = await response.json()

      showMessage(
        data.error || 'Failed to delete course.',
        'error'
      )
      return
    }

    await catalog.loadCourses()

    showMessage('Course deleted successfully!')
  } catch (error) {
    console.error(error)
    showMessage('Cannot connect to the Courses API.', 'error')
  } finally {
    deletingId.value = ''
  }
}

// Load courses when the page opens
onMounted(loadCourses)
</script>

<template>
  <section class="courses-page">
    <h2>Course Management</h2>

    <p class="description">
      Add, view, and manage courses.
    </p>

    <!-- Add Course Form -->
    <div class="form-card">
      <h3>Add Course</h3>

      <form @submit.prevent="addCourse">
        <label for="courseId">
          Course ID
        </label>

        <input
          id="courseId"
          v-model="courseId"
          type="text"
          placeholder="Example: CIS 3339"
          required
        />

        <label for="courseName">
          Course Name
        </label>

        <input
          id="courseName"
          v-model="courseName"
          type="text"
          placeholder="Enter course name"
          required
        />

        <button
          type="submit"
          :disabled="loading"
        >
          {{ loading ? 'Adding...' : 'Add Course' }}
        </button>
      </form>
    </div>

    <!-- Course List -->
    <div class="form-card">
      <h3>Course List</h3>

      <button
        type="button"
        @click="loadCourses"
      >
        Refresh Course List
      </button>

      <p
        v-if="courses.length === 0"
        class="empty-message"
      >
        No courses to display.
      </p>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Course ID</th>
              <th>Course Name</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="course in courses"
              :key="course.courseId"
            >
              <td>{{ course.courseId }}</td>

              <td>{{ course.courseName }}</td>

              <td>
                <button
                  type="button"
                  class="delete-btn"
                  :disabled="deletingId === course.courseId"
                  @click="deleteCourse(course.courseId)"
                >
                  {{
                    deletingId === course.courseId
                      ? 'Deleting...'
                      : 'Delete'
                  }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Reusable StatusMessage Component -->
    <StatusMessage
      :message="message"
      :type="messageType"
    />
  </section>
</template>

<style scoped>
.courses-page {
  max-width: 800px;
  margin: 0 auto;
  color: #222;
}

h2 {
  color: #163b63;
  font-size: 24px;
  margin-bottom: 8px;
}

.description {
  color: #333;
  margin-bottom: 25px;
}

.form-card {
  background-color: white;
  padding: 25px;
  border-radius: 10px;
  margin-top: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.07);
}

h3 {
  margin-top: 0;
  margin-bottom: 18px;
  font-size: 18px;
  color: #222;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

label {
  font-weight: bold;
  font-size: 14px;
  color: #222;
}

input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 14px;
  background-color: white;
  color: #222;
}

input:focus {
  outline: none;
  border-color: #163b63;
}

button {
  padding: 12px;
  margin-top: 10px;
  background-color: #163b63;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
}

button:hover {
  background-color: #245886;
}

button:disabled {
  background-color: #999;
  cursor: not-allowed;
}

.table-wrapper {
  overflow-x: auto;
  margin-top: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 12px;
  border: 1px solid #ddd;
  text-align: left;
}

th {
  background-color: #163b63;
  color: white;
}

.delete-btn {
  background-color: #c0392b;
  margin: 0;
}

.delete-btn:hover {
  background-color: #a93226;
}

.empty-message {
  margin-top: 20px;
  color: #666;
}

@media (max-width: 600px) {
  .form-card {
    padding: 16px;
  }

  th,
  td {
    padding: 8px;
    font-size: 12px;
  }
}
</style>
