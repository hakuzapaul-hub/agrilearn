import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { dashboardAPI } from '../services/api'
import {
  BookOpen,
  Clock,
  Award,
  TrendingUp,
  Calendar,
  Play,
  CheckCircle,
  BarChart3,
  Target
} from 'lucide-react'

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const [dashboardData, setDashboardData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getLearningDashboard()
      setDashboardData(response.data)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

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

  // Format learning time from seconds to hours
  const formatLearningTime = (seconds) => {
    if (!seconds) return '0h'
    const hours = Math.round(seconds / 3600)
    return `${hours}h`
  }

  const stats = [
    {
      icon: BookOpen,
      label: 'Total Courses',
      value: dashboardData?.statistics?.total_courses || 0,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: Award,
      label: 'Completed Courses',
      value: dashboardData?.statistics?.completed_courses || 0,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Clock,
      label: 'Learning Time',
      value: formatLearningTime(dashboardData?.statistics?.total_learning_time_seconds),
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: TrendingUp,
      label: 'Average Progress',
      value: dashboardData?.statistics?.average_progress 
        ? `${Math.round(dashboardData.statistics.average_progress)}%`
        : '0%',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.firstName || user?.first_name}!
          </h1>
          <p className="text-gray-600">
            Continue your agricultural learning journey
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
          {/* Continue Learning */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Continue Learning</h2>
                <Link to="/courses" className="text-primary-600 hover:text-primary-500 text-sm font-medium">
                  View All
                </Link>
              </div>

              <div className="space-y-4">
                {dashboardData?.enrollments?.length > 0 ? (
                  dashboardData.enrollments.map((enrollment) => (
                    <div key={enrollment.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <img 
                        src={enrollment.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80'}
                        alt={enrollment.title}
                        className="w-16 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{enrollment.title}</h3>
                        <p className="text-sm text-gray-600">
                          by {enrollment.instructor_first_name} {enrollment.instructor_last_name}
                        </p>
                        <div className="flex items-center space-x-4 mt-1">
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <Play size={14} />
                            <span>{enrollment.duration_hours}h</span>
                          </div>
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <BookOpen size={14} />
                            <span>{enrollment.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {Math.round(enrollment.progress_percentage || 0)}%
                          </div>
                          <div className="text-xs text-gray-500">Progress</div>
                        </div>
                        <Link 
                          to={`/learn/${enrollment.course_id}`}
                          className="btn-primary text-sm"
                        >
                          Continue
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                    <p className="text-gray-600 mb-4">Start your learning journey by enrolling in a course</p>
                    <Link to="/courses" className="btn-primary">
                      Browse Courses
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6 mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {dashboardData?.recentActivity?.length > 0 ? (
                  dashboardData.recentActivity.map((activity, index) => (
                    <div key={activity.lesson_id || index} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex-shrink-0">
                        {activity.is_completed ? (
                          <CheckCircle size={20} className="text-green-500" />
                        ) : (
                          <Play size={20} className="text-primary-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.is_completed ? 'Completed' : 'Started'} "{activity.lesson_title}"
                        </p>
                        <p className="text-sm text-gray-600 truncate">
                          in {activity.course_title}
                        </p>
                      </div>
                      <div className="text-sm text-gray-500 whitespace-nowrap">
                        {new Date(activity.updated_at || activity.completed_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No recent activity
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Learning Goals */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Learning Goals</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Target size={20} className="text-primary-500" />
                    <span className="text-sm font-medium text-gray-900">Complete 5 courses</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {dashboardData?.statistics?.completed_courses || 0}/5
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-500 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min(((dashboardData?.statistics?.completed_courses || 0) / 5) * 100, 100)}%` 
                    }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Clock size={20} className="text-primary-500" />
                    <span className="text-sm font-medium text-gray-900">20 learning hours</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {Math.round((dashboardData?.statistics?.total_learning_time_seconds || 0) / 3600)}/20h
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-500 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min(((dashboardData?.statistics?.total_learning_time_seconds || 0) / (20 * 3600)) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Achievements */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Achievements</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className={`text-center p-4 rounded-lg border ${
                  (dashboardData?.statistics?.completed_courses || 0) >= 1 
                    ? 'bg-yellow-50 border-yellow-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}>
                  <Award 
                    size={32} 
                    className={`mx-auto mb-2 ${
                      (dashboardData?.statistics?.completed_courses || 0) >= 1 
                        ? 'text-yellow-600' 
                        : 'text-gray-400'
                    }`} 
                  />
                  <div className="text-sm font-medium text-gray-900">First Course</div>
                  <div className="text-xs text-gray-600">
                    {(dashboardData?.statistics?.completed_courses || 0) >= 1 ? 'Completed' : 'Locked'}
                  </div>
                </div>
                <div className={`text-center p-4 rounded-lg border ${
                  (dashboardData?.statistics?.completed_courses || 0) >= 5 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}>
                  <BookOpen 
                    size={32} 
                    className={`mx-auto mb-2 ${
                      (dashboardData?.statistics?.completed_courses || 0) >= 5 
                        ? 'text-green-600' 
                        : 'text-gray-400'
                    }`} 
                  />
                  <div className="text-sm font-medium text-gray-900">Quick Learner</div>
                  <div className="text-xs text-gray-600">
                    {(dashboardData?.statistics?.completed_courses || 0) >= 5 ? 'Completed' : 'Locked'}
                  </div>
                </div>
              </div>
            </div>

            {/* Recommended Courses */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recommended</h2>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <img 
                    src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&q=80"
                    alt="Soil Science Basics"
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Soil Science Basics</h3>
                    <p className="text-xs text-gray-600">Beginner • 4h</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <img 
                    src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&q=80"
                    alt="Organic Pest Control"
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Organic Pest Control</h3>
                    <p className="text-xs text-gray-600">Intermediate • 6h</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard