import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { instructorAPI } from '../services/api'
import {
  BookOpen,
  Users,
  DollarSign,
  Star,
  TrendingUp,
  Calendar,
  Plus,
  Eye,
  Edit3
} from 'lucide-react'

const InstructorDashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const [dashboardData, setDashboardData] = useState(null)
  const [instructorCourses, setInstructorCourses] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchInstructorData()
  }, [])

  const fetchInstructorData = async () => {
    try {
      const [analyticsResponse, coursesResponse] = await Promise.all([
        instructorAPI.getAnalytics(),
        instructorAPI.getInstructorCourses({ limit: 6 })
      ])
      
      setDashboardData(analyticsResponse.data)
      setInstructorCourses(coursesResponse.data.courses || [])
    } catch (error) {
      console.error('Failed to fetch instructor data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const stats = [
    {
      icon: BookOpen,
      label: 'Total Courses',
      value: dashboardData?.analytics?.total_courses || 0,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: Users,
      label: 'Total Students',
      value: dashboardData?.analytics?.total_enrollments || 0,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: DollarSign,
      label: 'Total Revenue',
      value: `$${dashboardData?.analytics?.total_revenue || 0}`,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: Star,
      label: 'Average Rating',
      value: dashboardData?.analytics?.average_rating 
        ? dashboardData.analytics.average_rating.toFixed(1)
        : '0.0',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="card p-6">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Instructor Dashboard
          </h1>
          <p className="text-gray-600">
            Manage your courses and track your teaching performance
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="card p-6 hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <Icon size={24} className={stat.color} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Courses */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">My Courses</h2>
                <div className="flex items-center space-x-2">
                  <Link 
                    to="/instructor/courses" 
                    className="btn-secondary text-sm"
                  >
                    View All
                  </Link>
                  <Link 
                    to="/instructor/courses/create" 
                    className="btn-primary text-sm flex items-center"
                  >
                    <Plus size={16} className="mr-2" />
                    New Course
                  </Link>
                </div>
              </div>

              <div className="space-y-4">
                {instructorCourses.length > 0 ? (
                  instructorCourses.map((course) => (
                    <div key={course.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <img 
                        src={course.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80'}
                        alt={course.title}
                        className="w-16 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{course.title}</h3>
                        <div className="flex items-center space-x-4 mt-1">
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <Users size={14} />
                            <span>{course.total_enrollments || 0} students</span>
                          </div>
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <Star size={14} className="text-yellow-400 fill-current" />
                            <span>{course.average_rating ? course.average_rating.toFixed(1) : '0.0'}</span>
                          </div>
                          <div className={`text-xs px-2 py-1 rounded-full ${
                            course.is_published 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {course.is_published ? 'Published' : 'Draft'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Link 
                          to={`/courses/${course.id}`}
                          className="btn-secondary text-sm flex items-center"
                        >
                          <Eye size={14} className="mr-1" />
                          View
                        </Link>
                        <Link 
                          to={`/instructor/courses/${course.id}/edit`}
                          className="btn-primary text-sm flex items-center"
                        >
                          <Edit3 size={14} className="mr-1" />
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                    <p className="text-gray-600 mb-4">Create your first course to start teaching</p>
                    <Link to="/instructor/courses/create" className="btn-primary flex items-center justify-center w-full">
                      <Plus size={16} className="mr-2" />
                      Create Your First Course
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Enrollments */}
            {dashboardData?.recentEnrollments?.length > 0 && (
              <div className="card p-6 mt-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Enrollments</h2>
                <div className="space-y-4">
                  {dashboardData.recentEnrollments.map((enrollment) => (
                    <div key={enrollment.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <Users size={16} className="text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {enrollment.first_name} {enrollment.last_name}
                          </p>
                          <p className="text-sm text-gray-600">
                            enrolled in {enrollment.course_title}
                          </p>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(enrollment.enrolled_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link 
                  to="/instructor/courses/create" 
                  className="w-full btn-primary flex items-center justify-center"
                >
                  <Plus size={16} className="mr-2" />
                  Create New Course
                </Link>
                <Link 
                  to="/instructor/analytics" 
                  className="w-full btn-secondary flex items-center justify-center"
                >
                  <TrendingUp size={16} className="mr-2" />
                  View Analytics
                </Link>
              </div>
            </div>

            {/* Top Performing Courses */}
            {dashboardData?.topCourses?.length > 0 && (
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Top Courses</h3>
                <div className="space-y-3">
                  {dashboardData.topCourses.map((course) => (
                    <div key={course.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                      <img 
                        src={course.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&q=80'}
                        alt={course.title}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">{course.title}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <Users size={12} className="text-gray-400" />
                          <span className="text-xs text-gray-600">{course.enrollment_count} students</span>
                        </div>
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

export default InstructorDashboard