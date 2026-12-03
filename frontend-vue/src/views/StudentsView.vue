
<script setup>
import { ref } from 'vue'

// Add Student fields
const studentName = ref('')
const studentId = ref('')
const phone = ref('')
const zipCode = ref('')

// Search and Delete fields
const searchName = ref('')
const deleteName = ref('')

// Results and messages
const foundStudent = ref(null)
const addMessage = ref('')
const searchMessage = ref('')
const deleteMessage = ref('')

const loading = ref(false)
const searching = ref(false)
const deleting = ref(false)

// Add Student
async function addStudent() {
  if (
    !studentName.value.trim() ||
    !studentId.value.trim() ||
    !phone.value.trim() ||
    !zipCode.value.trim()
  ) {
    addMessage.value = 'Please fill in all fields.'
    return
  }

  loading.value = true
  addMessage.value = ''

  try {
    const response = await fetch('http://localhost:3000/add-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: studentName.value.trim(),
        id: studentId.value.trim(),
        phone: phone.value.trim(),
        zip: zipCode.value.trim(),
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      addMessage.value = data.error || 'Failed to add student.'
      return
    }

    addMessage.value = 'Student added successfully!'

    studentName.value = ''
    studentId.value = ''
    phone.value = ''
    zipCode.value = ''
  } catch (error) {
    console.error(error)
    addMessage.value = 'Cannot connect to backend server.'
  } finally {
    loading.value = false
  }
}

// Find Student
async function findStudent() {
  if (!searchName.value.trim()) {
    searchMessage.value = 'Please enter a student name.'
    return
  }

  searching.value = true
  searchMessage.value = ''
  foundStudent.value = null

  try {
    const response = await fetch('http://localhost:3000/find-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: searchName.value.trim(),
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      searchMessage.value = data.error || 'Student not found.'
      return
    }

    foundStudent.value = data
    searchMessage.value = 'Student found successfully!'
  } catch (error) {
    console.error(error)
    searchMessage.value = 'Cannot connect to backend server.'
  } finally {
    searching.value = false
  }
}

// Delete Student
async function deleteStudent() {
  if (!deleteName.value.trim()) {
    deleteMessage.value = 'Please enter a student name.'
    return
  }

  const confirmed = window.confirm(
    `Are you sure you want to delete ${deleteName.value}?`
  )

  if (!confirmed) return

  deleting.value = true
  deleteMessage.value = ''

  try {
    const response = await fetch('http://localhost:3000/delete-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: deleteName.value.trim(),
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      deleteMessage.value = data.error || 'Failed to delete student.'
      return
    }

    deleteMessage.value = 'Student deleted successfully!'

    // Clear deleted student from search results
    if (foundStudent.value?.name === data.student?.name) {
      foundStudent.value = null
      searchMessage.value = ''
    }

    deleteName.value = ''
  } catch (error) {
    console.error(error)
    deleteMessage.value = 'Cannot connect to backend server.'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section class="students-page">
    <h2>Student Management</h2>
    <p class="description">
      Add, search, and manage student records.
    </p>

    <!-- Add Student -->
    <div class="form-card">
      <h3>Add Student</h3>

      <form @submit.prevent="addStudent">
        <label for="studentName">Student Name</label>
        <input
          id="studentName"
          v-model="studentName"
          type="text"
          placeholder="Enter student name"
        />

        <label for="studentId">Student ID</label>
        <input
          id="studentId"
          v-model="studentId"
          type="text"
          placeholder="Enter student ID"
        />

        <label for="phone">Phone Number</label>
        <input
          id="phone"
          v-model="phone"
          type="tel"
          placeholder="Enter phone number"
        />

        <label for="zipCode">ZIP Code</label>
        <input
          id="zipCode"
          v-model="zipCode"
          type="text"
          placeholder="Enter ZIP code"
        />

        <button type="submit" :disabled="loading">
          {{ loading ? 'Adding Student...' : 'Add Student' }}
        </button>
      </form>

      <p v-if="addMessage" class="message">
        {{ addMessage }}
      </p>
    </div>

    <!-- Find Student -->
    <div class="form-card">
      <h3>Find Student</h3>

      <form @submit.prevent="findStudent">
        <label for="searchName">Student Name</label>
        <input
          id="searchName"
          v-model="searchName"
          type="text"
          placeholder="Enter student name to search"
        />

        <button type="submit" :disabled="searching">
          {{ searching ? 'Searching...' : 'Find Student' }}
        </button>
      </form>

      <p v-if="searchMessage" class="message">
        {{ searchMessage }}
      </p>

      <div v-if="foundStudent" class="result-card">
        <h4>Student Information</h4>

        <p><strong>Name:</strong> {{ foundStudent.name }}</p>
        <p><strong>ID:</strong> {{ foundStudent.id }}</p>
        <p><strong>Phone:</strong> {{ foundStudent.phone }}</p>
        <p><strong>ZIP Code:</strong> {{ foundStudent.zip }}</p>
      </div>
    </div>

    <!-- Delete Student -->
    <div class="form-card">
      <h3>Delete Student</h3>

      <form @submit.prevent="deleteStudent">
        <label for="deleteName">Student Name</label>
        <input
          id="deleteName"
          v-model="deleteName"
          type="text"
          placeholder="Enter student name to delete"
        />

        <button
          type="submit"
          class="delete-button"
          :disabled="deleting"
        >
          {{ deleting ? 'Deleting...' : 'Delete Student' }}
        </button>
      </form>

      <p v-if="deleteMessage" class="message">
        {{ deleteMessage }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.students-page {
  max-width: 800px;
  margin: 0 auto;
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
  font-size: 18px;
  margin-top: 0;
  margin-bottom: 15px;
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
  background: white;
  color: #222;
}

input:focus {
  outline: none;
  border-color: #163b63;
}

button {
  margin-top: 10px;
  padding: 12px;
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

.delete-button {
  background-color: #c0392b;
}

.delete-button:hover {
  background-color: #a93226;
}

.message {
  margin-top: 18px;
  padding: 12px;
  background-color: #eef7f1;
  border-radius: 5px;
  color: #087b56;
  font-weight: 500;
}

.result-card {
  margin-top: 20px;
  padding: 20px;
  background-color: #f4f6f9;
  border: 1px solid #ddd;
  border-radius: 6px;
  color: #222;
}

.result-card h4 {
  margin-top: 0;
  color: #163b63;
}

.result-card p {
  margin: 8px 0;
}
</style>
