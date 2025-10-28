import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { coursesAPI } from '../../services/api'

export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await coursesAPI.getCourses(filters)
      return response
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch courses')
    }
  }
)

export const fetchCourseById = createAsyncThunk(
  'courses/fetchCourseById',
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await coursesAPI.getCourseById(courseId)
      return response
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch course')
    }
  }
)

export const createCourse = createAsyncThunk(
  'courses/createCourse',
  async (courseData, { rejectWithValue }) => {
    try {
      const response = await coursesAPI.createCourse(courseData)
      return response
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create course')
    }
  }
)

export const enrollInCourse = createAsyncThunk(
  'courses/enrollInCourse',
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await coursesAPI.enrollInCourse(courseId)
      return { courseId, ...response }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to enroll in course')
    }
  }
)

const coursesSlice = createSlice({
  name: 'courses',
  initialState: {
    courses: [],
    currentCourse: null,
    pagination: {},
    isLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentCourse: (state) => {
      state.currentCourse = null
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Courses
      .addCase(fetchCourses.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.isLoading = false
        state.courses = action.payload.courses
        state.pagination = action.payload.pagination
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Fetch Course By ID
      .addCase(fetchCourseById.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchCourseById.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentCourse = action.payload.course
      })
      .addCase(fetchCourseById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Enroll in Course
      .addCase(enrollInCourse.fulfilled, (state, action) => {
        // Update enrollment status in current course
        if (state.currentCourse && state.currentCourse.id === action.payload.courseId) {
          state.currentCourse.isEnrolled = true
        }
      })
  },
})

export const { clearCurrentCourse, clearError } = coursesSlice.actions
export default coursesSlice.reducer