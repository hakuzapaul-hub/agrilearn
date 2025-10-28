import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCourses } from '../store/slices/coursesSlice'
import { 
  ArrowRight, 
  Play, 
  Users, 
  Award, 
  BookOpen,
  Star,
  Clock,
  BarChart3
} from 'lucide-react'

const LandingPage = () => {
  const dispatch = useDispatch()
  const { courses, isLoading } = useSelector((state) => state.courses)

  useEffect(() => {
    dispatch(fetchCourses({ limit: 6 }))
  }, [dispatch])

  // Transform courses data to match your backend structure
  const transformedCourses = Array.isArray(courses) ? courses : courses?.courses || []

  const stats = [
    { icon: Users, value: '10,000+', label: 'Students Enrolled' },
    { icon: Award, value: '50+', label: 'Expert Instructors' },
    { icon: BookOpen, value: '200+', label: 'Courses Available' },
    { icon: BarChart3, value: '98%', label: 'Satisfaction Rate' },
  ]

  const features = [
    {
      icon: Play,
      title: 'Video Lessons',
      description: 'High-quality video content from industry experts'
    },
    {
      icon: BookOpen,
      title: 'Comprehensive Resources',
      description: 'Downloadable guides, articles, and templates'
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description: 'Learn from experienced agriculture professionals'
    },
    {
      icon: Award,
      title: 'Certification',
      description: 'Earn certificates upon course completion'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-green-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Learn Modern
                <span className="text-primary-600"> Agriculture</span>
                Skills Online
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Join thousands of farmers and agriculture enthusiasts mastering modern farming techniques, 
                sustainable practices, and innovative agricultural technologies.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/courses" className="btn-primary text-lg px-8 py-4 flex items-center justify-center">
                  Explore Courses
                  <ArrowRight size={20} className="ml-2" />
                </Link>
                <Link to="/register" className="btn-secondary text-lg px-8 py-4 text-center">
                  Start Learning Free
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-xl p-6 transform rotate-2">
                <img 
                  src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Agriculture Learning"
                  className="rounded-xl w-full h-64 object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-6 transform -rotate-2">
                <img 
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Farm Education"
                  className="rounded-xl w-full h-48 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div key={index} className="text-center">
                  <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon size={24} className="text-primary-600" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                  <div className="text-gray-600">{stat.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose AgriLearn?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide the most comprehensive agricultural education platform with 
              cutting-edge content and expert guidance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className="card p-6 text-center hover:shadow-lg transition-shadow duration-300">
                  <div className="bg-primary-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon size={20} className="text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Courses</h2>
              <p className="text-gray-600">Start your agricultural journey with our most popular courses</p>
            </div>
            <Link to="/courses" className="btn-primary flex items-center">
              View All Courses
              <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="card p-6 animate-pulse">
                  <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                  <div className="space-y-2">
                    <div className="bg-gray-200 h-4 rounded"></div>
                    <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                    <div className="bg-gray-200 h-4 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {transformedCourses.slice(0, 6).map((course) => {
                // Transform course data to match your backend structure
                const courseData = course.course || course
                
                return (
                  <div key={courseData.id} className="card overflow-hidden hover:shadow-lg transition-shadow duration-300">
                    <div className="relative">
                      <img 
                        src={courseData.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}
                        alt={courseData.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 right-4 bg-primary-500 text-white px-2 py-1 rounded-full text-sm font-medium capitalize">
                        {courseData.difficulty_level}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-primary-600 font-medium">{courseData.category}</span>
                        <div className="flex items-center space-x-1">
                          <Star size={16} className="text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600">
                            {courseData.average_rating ? courseData.average_rating.toFixed(1) : '4.5'}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{courseData.title}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {courseData.short_description || courseData.description}
                      </p>
                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center space-x-1">
                          <Clock size={16} />
                          <span>{courseData.duration_hours}h</span>
                        </div>
                        <span>{courseData.total_enrollments || 0} students</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">
                          ${typeof courseData.price === 'number' ? courseData.price.toFixed(2) : '0.00'}
                        </span>
                        <Link 
                          to={`/courses/${courseData.id}`}
                          className="btn-primary text-sm"
                        >
                          View Course
                        </Link>
                      </div>
                      
                      {/* Instructor Info */}
                      {courseData.instructor && (
                        <div className="flex items-center mt-4 pt-4 border-t border-gray-200">
                          <img 
                            src={courseData.instructor.profile_image || `https://ui-avatars.com/api/?name=${courseData.instructor.name}&background=16a34a&color=fff`}
                            alt={courseData.instructor.name}
                            className="w-6 h-6 rounded-full mr-2"
                          />
                          <span className="text-sm text-gray-600">{courseData.instructor.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Show message when no courses available */}
          {!isLoading && transformedCourses.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses available yet</h3>
              <p className="text-gray-600 mb-4">Check back soon for new courses!</p>
              <Link to="/courses" className="btn-primary">
                Browse All Courses
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Transform Your Agricultural Skills?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of successful farmers and agriculture professionals who have transformed their practices with AgriLearn.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Get Started Today
            </Link>
            <Link to="/courses" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage