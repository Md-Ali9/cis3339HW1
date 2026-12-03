
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// ========================================
// MONGODB MODELS
// ========================================

// Student Schema
const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  id: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  zip: {
    type: String,
    required: true,
    trim: true
  }
})

// Course Schema
const courseSchema = new mongoose.Schema({
  courseId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  courseName: {
    type: String,
    required: true,
    trim: true
  }
})

// Enrollment Schema
const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  }
})

// Prevent duplicate enrollments
enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true }
)

const Student = mongoose.model('Student', studentSchema)
const Course = mongoose.model('Course', courseSchema)
const Enrollment = mongoose.model(
  'Enrollment',
  enrollmentSchema
)

// ========================================
// ERROR HANDLER
// ========================================

function handleError(res, error) {
  console.error(error)

  if (error.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate ID or enrollment already exists.'
    })
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: error.message
    })
  }

  return res.status(500).json({
    error: 'Internal server error'
  })
}

// ========================================
// STUDENT ROUTES
// ========================================

// Add Student
app.post('/add-student', async (req, res) => {
  try {
    const { name, id, phone, zip } = req.body

    if (![name, id, phone, zip].every(
      value => typeof value === 'string' && value.trim()
    )) {
      return res.status(400).json({
        error: 'All student fields are required.'
      })
    }

    const student = await Student.create({
      name,
      id,
      phone,
      zip
    })

    res.status(201).json({
      message: 'Student added successfully',
      student
    })

  } catch (error) {
    handleError(res, error)
  }
})

// Find Student
app.post('/find-student', async (req, res) => {
  try {
    const { name } = req.body

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Student name is required.'
      })
    }

    const student = await Student.findOne({
      name: name.trim()
    })

    if (!student) {
      return res.status(404).json({
        error: 'Student not found.'
      })
    }

    res.json(student)

  } catch (error) {
    handleError(res, error)
  }
})

// Get All Students
app.get('/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ name: 1 })

    res.json(students)

  } catch (error) {
    handleError(res, error)
  }
})

// Delete Student
app.post('/delete-student', async (req, res) => {
  try {
    const { name } = req.body

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Student name is required.'
      })
    }

    const student = await Student.findOne({
      name: name.trim()
    })

    if (!student) {
      return res.status(404).json({
        error: 'Student not found.'
      })
    }

    // Remove related enrollments first
    await Enrollment.deleteMany({
      student: student._id
    })

    await Student.deleteOne({
      _id: student._id
    })

    res.json({
      message: 'Student deleted successfully',
      student
    })

  } catch (error) {
    handleError(res, error)
  }
})

// ========================================
// COURSE ROUTES
// ========================================

// Add Course
app.post('/courses', async (req, res) => {
  try {
    const { courseId, courseName } = req.body

    if (
      typeof courseId !== 'string' ||
      !courseId.trim() ||
      typeof courseName !== 'string' ||
      !courseName.trim()
    ) {
      return res.status(400).json({
        error: 'Course ID and name are required.'
      })
    }

    const course = await Course.create({
      courseId,
      courseName
    })

    res.status(201).json(course)

  } catch (error) {
    handleError(res, error)
  }
})

// Get All Courses
app.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({
      courseId: 1
    })

    res.json(courses)

  } catch (error) {
    handleError(res, error)
  }
})

// Delete Course
app.delete('/courses/:courseId', async (req, res) => {
  try {
    const course = await Course.findOne({
      courseId: req.params.courseId
    })

    if (!course) {
      return res.status(404).json({
        error: 'Course not found.'
      })
    }

    // Remove related enrollments first
    await Enrollment.deleteMany({
      course: course._id
    })

    await Course.deleteOne({
      _id: course._id
    })

    res.json({
      message: 'Course deleted successfully'
    })

  } catch (error) {
    handleError(res, error)
  }
})

// ========================================
// ENROLLMENT ROUTES
// ========================================

// Enroll Student
app.post('/enrollments', async (req, res) => {
  try {
    const { studentId, courseId } = req.body

    if (!studentId || !courseId) {
      return res.status(400).json({
        error: 'Student and course are required.'
      })
    }

    const student = await Student.findOne({
      id: studentId
    })

    const course = await Course.findOne({
      courseId
    })

    if (!student || !course) {
      return res.status(404).json({
        error: 'Student or course not found.'
      })
    }

    const enrollment = await Enrollment.create({
      student: student._id,
      course: course._id
    })

    res.status(201).json({
      message: 'Enrollment created successfully',
      enrollment
    })

  } catch (error) {
    handleError(res, error)
  }
})

// View Course Roster
app.get('/enrollments/:courseId', async (req, res) => {
  try {
    const course = await Course.findOne({
      courseId: req.params.courseId
    })

    if (!course) {
      return res.status(404).json({
        error: 'Course not found.'
      })
    }

    const enrollments = await Enrollment.find({
      course: course._id
    }).populate('student')

    const students = enrollments
      .filter(item => item.student)
      .map(item => item.student)

    res.json(students)

  } catch (error) {
    handleError(res, error)
  }
})

// ========================================
// SERVE VUE PRODUCTION BUILD
// ========================================

// Location of frontend-vue/dist folder
const frontendPath = path.join(
  __dirname,
  '..',
  'frontend-vue',
  'dist'
)

// Serve Vue's built static files
app.use(express.static(frontendPath))

// Allow Vue Router navigation and refreshes
app.use((req, res, next) => {
  if (req.method !== 'GET' || !req.accepts('html')) {
    return next()
  }

  res.sendFile(path.join(frontendPath, 'index.html'))
})

// ========================================
// CONNECT TO MONGODB AND START SERVER
// ========================================

async function startServer() {
  try {
    const uri = process.env.MONGODB_URI

    if (!uri) {
      throw new Error('MONGODB_URI missing from .env')
    }

    await mongoose.connect(uri)

    // Initialize MongoDB collection indexes
    await Promise.all([
      Student.init(),
      Course.init(),
      Enrollment.init()
    ])

    console.log('Connected to MongoDB successfully!')

    app.listen(PORT, () => {
      console.log(
        `Server is running on http://localhost:${PORT}`
      )
    })

  } catch (error) {
    console.error('Startup failed:', error)
    process.exit(1)
  }
}

startServer()
