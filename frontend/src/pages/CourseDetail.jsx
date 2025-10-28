import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCourseById, enrollInCourse } from '../store/slices/coursesSlice'
import { reviewsAPI, enrollmentsAPI } from '../services/api'
import {
  Star,
  Clock,
  Users,
  Play,
  CheckCircle,
  BookOpen,
  ArrowLeft,
  Share2,
  Heart
} from 'lucide-react'

const CourseDetail = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { currentCourse, isLoading } = useSelector((state) => state.courses)
  const { user } = useSelector((state) => state.auth)
  const [reviews, setReviews] = useState([])
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [showAllLessons, setShowAllLessons] = useState(false)

  useEffect(() => {
    dispatch(fetchCourseById(id))
    fetchReviews()
    checkEnrollment()
  }, [id, dispatch])

  const fetchReviews = async () => {
    try {
      // Your backend returns reviews in the course object
      if (currentCourse && currentCourse.reviews) {
        setReviews(currentCourse.reviews)
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error)
    }
  }

  const checkEnrollment = async () => {
    if (!user) return
    try {
      const response = await enrollmentsAPI.getUserEnrollments(user.id)
      // Your backend returns enrollments array with course_id
      const enrollment = response.data.enrollments.find(e => e.course_id === parseInt(id))
      setIsEnrolled(!!enrollment)
    } catch (error) {
      console.error('Failed to check enrollment:', error)
    }
  }

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      await dispatch(enrollInCourse(id)).unwrap()
      setIsEnrolled(true)
    } catch (error) {
      console.error('Failed to enroll:', error)
    }
  }

  if (isLoading || !currentCourse) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-64 bg-gray-200 rounded-lg"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
              <div className="space-y-4">
                <div className="h-48 bg-gray-200 rounded-lg"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Use the course data from your backend response
  const course = currentCourse.course || currentCourse
  const instructor = course.instructor || {}
  const lessons = course.lessons || []
  const reviewsData = course.reviews || reviews

  const displayedLessons = showAllLessons 
    ? lessons 
    : lessons.slice(0, 5)

  // Filter preview lessons - you might want to add an is_preview field to your lessons table
  const previewLessons = lessons.slice(0, 2) // Show first 2 lessons as preview

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Link to="/courses" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft size={20} className="mr-2" />
              Back to Courses
            </Link>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span>{course.category}</span>
              <span>•</span>
              <span className="capitalize">{course.difficulty_level}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="card p-6 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
              <p className="text-gray-600 text-lg mb-6">{course.description}</p>
              
              <div className="flex items-center space-x-6 text-sm text-gray-600 mb-6">
                <div className="flex items-center space-x-1">
                  <Star size={16} className="text-yellow-400 fill-current" />
                  <span>{(course.average_rating || 4.5).toFixed(1)} rating</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users size={16} />
                  <span>{course.total_enrollments || 0} students</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock size={16} />
                  <span>{course.duration_hours} hours</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <Heart size={20} />
                  <span>Save</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <Share2 size={20} />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* What You'll Learn */}
            <div className="card p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What You'll Learn</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Modern farming techniques and technologies",
                  "Sustainable agricultural practices",
                  "Crop management and optimization",
                  "Soil health and fertility management",
                  "Pest and disease control methods",
                  "Business aspects of farming"
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Course Content */}
            <div className="card p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Course Content</h2>
                <div className="text-sm text-gray-600">
                  {lessons.length} lessons • {course.duration_hours} hours
                </div>
              </div>

              <div className="space-y-3">
                {displayedLessons.map((lesson, index) => (
                  <div key={lesson.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <Play size={16} className="text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{lesson.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span className="capitalize">{lesson.content_type || 'video'}</span>
                        <span>•</span>
                        <span>{lesson.duration_minutes || 10} min</span>
                        {previewLessons.some(preview => preview.id === lesson.id) && !isEnrolled && (
                          <>
                            <span>•</span>
                            <span className="text-primary-600 font-medium">Preview</span>
                          </>
                        )}
                      </div>
                    </div>
                    {isEnrolled ? (
                      <Link 
                        to={`/learn/${course.id}/lesson/${lesson.id}`}
                        className="btn-primary text-sm"
                      >
                        Start
                      </Link>
                    ) : previewLessons.some(preview => preview.id === lesson.id) ? (
                      <Link 
                        to={`/learn/${course.id}/lesson/${lesson.id}?preview=true`}
                        className="btn-primary text-sm"
                      >
                        Preview
                      </Link>
                    ) : (
                      <div className="text-sm text-gray-500">Locked</div>
                    )}
                  </div>
                ))}
              </div>

              {lessons.length > 5 && (
                <button
                  onClick={() => setShowAllLessons(!showAllLessons)}
                  className="w-full mt-4 btn-secondary"
                >
                  {showAllLessons ? 'Show Less' : `Show All ${lessons.length} Lessons`}
                </button>
              )}
            </div>

            {/* Instructor */}
            <div className="card p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Instructor</h2>
              <div className="flex items-start space-x-4">
                <img 
                  src={instructor.profile_image || `https://ui-avatars.com/api/?name=${instructor.name}&background=16a34a&color=fff`}
                  alt={instructor.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{instructor.name}</h3>
                  <p className="text-primary-600 font-medium mb-2">{instructor.specialization}</p>
                  <p className="text-gray-600 mb-3">{instructor.bio}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Star size={16} className="text-yellow-400 fill-current" />
                      <span>4.8 Instructor Rating</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users size={16} />
                      <span>1,234 Students</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <BookOpen size={16} />
                      <span>8 Courses</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Student Reviews</h2>
              <div className="space-y-6">
                {reviewsData.length > 0 ? (
                  reviewsData.map((review) => (
                    <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-center space-x-3 mb-3">
                        <img 
                          src={review.profile_image || `https://ui-avatars.com/api/?name=${review.first_name}+${review.last_name}&background=16a34a&color=fff`}
                          alt={`${review.first_name} ${review.last_name}`}
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <h4 className="font-medium text-gray-900">{review.first_name} {review.last_name}</h4>
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i}
                                size={16} 
                                className={i < review.rating ? "text-yellow-400 fill-current" : "text-gray-300"} 
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No reviews yet. Be the first to review this course!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Course Card */}
            <div className="card p-6 sticky top-6">
              <div className="relative mb-4">
                <img 
                  src={course.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}
                  alt={course.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
                <div className="absolute top-4 right-4 bg-primary-500 text-white px-2 py-1 rounded-full text-sm font-medium capitalize">
                  {course.difficulty_level}
                </div>
              </div>

              <div className="text-3xl font-bold text-gray-900 mb-2">
                ${typeof course.price === 'number' ? course.price.toFixed(2) : '0.00'}
              </div>
              
              {isEnrolled ? (
                <Link 
                  to={`/learn/${course.id}`}
                  className="w-full btn-primary flex items-center justify-center mb-4"
                >
                  <Play size={20} className="mr-2" />
                  Continue Learning
                </Link>
              ) : (
                <button
                  onClick={handleEnroll}
                  className="w-full btn-primary mb-4"
                >
                  Enroll Now
                </button>
              )}

              <div className="text-center text-sm text-gray-600 mb-6">
                30-day money-back guarantee
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Course level</span>
                  <span className="font-medium capitalize">{course.difficulty_level}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{course.duration_hours} hours</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Lessons</span>
                  <span className="font-medium">{lessons.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Category</span>
                  <span className="font-medium">{course.category}</span>
                </div>
              </div>
            </div>

            {/* Preview Lessons */}
            {previewLessons.length > 0 && !isEnrolled && (
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Free Preview</h3>
                <div className="space-y-3">
                  {previewLessons.map((lesson) => (
                    <div key={lesson.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                      <Play size={16} className="text-primary-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{lesson.title}</p>
                        <p className="text-xs text-gray-600">{lesson.duration_minutes || 10} min</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CourseDetail