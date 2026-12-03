
<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCatalogStore } from '../stores/catalog'
import StatusMessage from '../components/StatusMessage.vue'

const API = 'http://localhost:3000'

// Shared Pinia data
const catalog = useCatalogStore()
const { students, courses } = storeToRefs(catalog)

// Enrollment form
const selectedStudent = ref('')
const selectedCourse = ref('')

// Course roster
const rosterCourse = ref('')
const enrolledStudents = ref([])

// Messages
const message = ref('')
const messageType = ref('success')
const rosterMessage = ref('')
const rosterMessageType = ref('success')

// Loading states
const loading = ref(false)
const rosterLoading = ref(false)

// Display enrollment messages
function showMessage(text, type = 'success') {
  message.value = text
  messageType.value = type
}

// Display roster messages
function showRosterMessage(text, type = 'success') {
  rosterMessage.value = text
  rosterMessageType.value = type
}

// Load students and courses from Pinia
async function loadData() {
  try {
    await catalog.loadAll()
  } catch (error) {
    console.error(error)
    showMessage(
      'Unable to load students or courses.',
      'error'
    )
  }
}

// Enroll student in selected course
async function enrollStudent() {
  if (!selectedStudent.value || !selectedCourse.value) {
    showMessage(
      'Please select a student and course.',
      'error'
    )
    return
  }

  loading.value = true
  message.value = ''

  try {
    const response = await fetch(`${API}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        studentId: selectedStudent.value,
        courseId: selectedCourse.value,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      showMessage(
        data.error || 'Enrollment failed.',
        'error'
      )
      return
    }

    // Refresh roster if displaying the same course
    if (rosterCourse.value === selectedCourse.value) {
      await viewRoster()
    }

    showMessage('Student enrolled successfully!')

    // Clear form
    selectedStudent.value = ''
    selectedCourse.value = ''

  } catch (error) {
    console.error(error)
    showMessage(
      'Cannot connect to backend server.',
      'error'
    )
  } finally {
    loading.value = false
  }
}

// Load roster for selected course
async function viewRoster() {
  if (!rosterCourse.value) {
    enrolledStudents.value = []
    showRosterMessage(
      'Please select a course.',
      'error'
    )
    return
  }

  rosterLoading.value = true
  rosterMessage.value = ''
  enrolledStudents.value = []

  try {
    const response = await fetch(
      `${API}/enrollments/${encodeURIComponent(rosterCourse.value)}`
    )

    const data = await response.json()

    if (!response.ok) {
      showRosterMessage(
        data.error || 'Unable to load roster.',
        'error'
      )
      return
    }

    enrolledStudents.value = data

    if (data.length === 0) {
      showRosterMessage(
        'No students enrolled in this course.'
      )
    } else {
      showRosterMessage(
        `${data.length} student(s) enrolled in this course.`
      )
    }

  } catch (error) {
    console.error(error)
    showRosterMessage(
      'Cannot connect to backend server.',
      'error'
    )
  } finally {
    rosterLoading.value = false
  }
}

// Clear old roster on course selection change
function clearRoster() {
  enrolledStudents.value = []
  rosterMessage.value = ''
}

// Load data when page opens
onMounted(loadData)
</script>

<template>
  <section class="enrollments-page">
    <h2>Enrollment Management</h2>

    <p class="description">
      Enroll students in courses and view course rosters.
    </p>

    <!-- Enroll Student Section -->
    <div class="form-card">
      <h3>Enroll Student</h3>

      <form @submit.prevent="enrollStudent">

        <label for="student">
          Select Student
        </label>

        <select
          id="student"
          v-model="selectedStudent"
          required
        >
          <option value="" disabled>
            Choose a student
          </option>

          <option
            v-for="student in students"
            :key="student.id"
            :value="student.id"
          >
            {{ student.name }} ({{ student.id }})
          </option>
        </select>

        <label for="course">
          Select Course
        </label>

        <select
          id="course"
          v-model="selectedCourse"
          required
        >
          <option value="" disabled>
            Choose a course
          </option>

          <option
            v-for="course in courses"
            :key="course.courseId"
            :value="course.courseId"
          >
            {{ course.courseId }} - {{ course.courseName }}
          </option>
        </select>

        <button
          type="submit"
          :disabled="loading"
        >
          {{ loading ? 'Enrolling...' : 'Enroll Student' }}
        </button>
      </form>

      <!-- Reusable Status Message -->
      <StatusMessage
        :message="message"
        :type="messageType"
      />
    </div>

    <!-- View Course Roster Section -->
    <div class="form-card">
      <h3>View Course Roster</h3>

      <form @submit.prevent="viewRoster">

        <label for="rosterCourse">
          Select Course
        </label>

        <select
          id="rosterCourse"
          v-model="rosterCourse"
          required
          @change="clearRoster"
        >
          <option value="" disabled>
            Choose a course
          </option>

          <option
            v-for="course in courses"
            :key="course.courseId"
            :value="course.courseId"
          >
            {{ course.courseId }} - {{ course.courseName }}
          </option>
        </select>

        <button
          type="submit"
          :disabled="rosterLoading"
        >
          {{ rosterLoading ? 'Loading...' : 'View Roster' }}
        </button>
      </form>

      <!-- Reusable Roster Message -->
      <StatusMessage
        :message="rosterMessage"
        :type="rosterMessageType"
      />

      <!-- Course Roster Table -->
      <div
        v-if="enrolledStudents.length > 0"
        class="table-wrapper"
      >
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Phone</th>
              <th>ZIP Code</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="student in enrolledStudents"
              :key="student.id"
            >
              <td>{{ student.id }}</td>
              <td>{{ student.name }}</td>
              <td>{{ student.phone }}</td>
              <td>{{ student.zip }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<style scoped>
.enrollments-page {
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
  margin-bottom: 25px;
  color: #333;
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
  font-size: 14px;
  font-weight: bold;
}

select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 14px;
  background: white;
  color: #222;
}

select:focus {
  outline: none;
  border-color: #163b63;
}

button {
  margin-top: 10px;
  padding: 12px;
  background: #163b63;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
}

button:hover {
  background: #245886;
}

button:disabled {
  background: #999;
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
  background: #163b63;
  color: white;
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
