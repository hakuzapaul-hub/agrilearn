import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (profileData) => api.put('/users/profile', profileData),
}

// Courses API
export const coursesAPI = {
  getCourses: (filters = {}) => api.get('/courses', { params: filters }),
  getCourseById: (courseId) => api.get(`/courses/${courseId}`),
  createCourse: (courseData) => api.post('/courses', courseData),
  enrollInCourse: (courseId) => api.post(`/courses/${courseId}/enroll`),
  getCourseLessons: (courseId) => api.get(`/courses/${courseId}/lessons`),
}

// Lessons API
export const lessonsAPI = {
  updateProgress: (lessonId, progressData) => api.post(`/lessons/${lessonId}/progress`, progressData),
}

// Enrollments API
export const enrollmentsAPI = {
  getUserEnrollments: (userId) => api.get(`/enrollments/user/${userId}`),
}

// Resources API
export const resourcesAPI = {
  getResources: (filters = {}) => api.get('/resources', { params: filters }),
  createResource: (resourceData) => api.post('/resources', resourceData),
}

// Reviews API
export const reviewsAPI = {
  createReview: (reviewData) => api.post('/reviews', reviewData),
  getCourseReviews: (courseId) => api.get(`/reviews/course/${courseId}`),
}

// Dashboard API
export const dashboardAPI = {
  getLearningDashboard: () => api.get('/dashboard/learning'),
  getInstructorDashboard: () => api.get('/instructor/dashboard'),
}

// Upload API
export const uploadAPI = {
  uploadFile: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
}

export default api