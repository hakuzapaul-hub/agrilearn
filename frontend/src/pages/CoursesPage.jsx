import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCourses } from '../store/slices/coursesSlice'
import { 
  Search, 
  Filter, 
  Star, 
  Clock, 
  Users,
  Grid,
  List,
  X
} from 'lucide-react'

const CoursesPage = () => {
  const dispatch = useDispatch()
  const { courses, pagination, isLoading } = useSelector((state) => state.courses)
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    difficulty: '',
    page: 1,
    limit: 12
  })
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState('grid')

  const categories = [
    'Crop Production',
    'Organic Farming',
    'Soil Management',
    'Livestock Management',
    'Agricultural Technology',
    'Sustainable Farming',
    'Pest Control',
    'Irrigation Systems'
  ]

  const difficultyLevels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' }
  ]

  useEffect(() => {
    dispatch(fetchCourses(filters))
  }, [dispatch, filters])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      difficulty: '',
      page: 1,
      limit: 12
    })
  }

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Transform courses data to match your backend structure
  const transformedCourses = Array.isArray(courses) ? courses : courses?.courses || []

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Courses</h1>
          <p className="text-gray-600">Discover {pagination?.total || '0'} courses to advance your agricultural skills</p>
        </div>

        {/* Search and Filters */}
        <div className="card p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search courses..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* View Toggle */}
            <div className="flex items-center space-x-2 border border-gray-300 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-600'}`}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-600'}`}
              >
                <List size={20} />
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Filter size={20} />
              <span>Filters</span>
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                  <select
                    value={filters.difficulty}
                    onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Levels</option>
                    {difficultyLevels.map(level => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>

                {/* Clear Filters */}
                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <X size={16} />
                    <span>Clear Filters</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Courses Grid/List */}
        {isLoading ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className={`card p-6 animate-pulse ${viewMode === 'list' ? 'flex' : ''}`}>
                <div className={`bg-gray-200 rounded-lg ${viewMode === 'list' ? 'w-48 h-32 mr-6' : 'h-48 mb-4'}`}></div>
                <div className="flex-1 space-y-2">
                  <div className="bg-gray-200 h-4 rounded"></div>
                  <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                  <div className="bg-gray-200 h-4 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {transformedCourses.map((course) => (
                <CourseCard key={course.id} course={course} viewMode={viewMode} />
              ))}
            </div>

            {/* No Results */}
            {transformedCourses.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search criteria or browse all courses.</p>
                <button
                  onClick={clearFilters}
                  className="btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {pagination?.pages > 1 && (
          <div className="flex justify-center mt-12">
            <nav className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 1}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 rounded-lg font-medium ${
                    page === filters.page
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page === pagination.pages}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  )
}

const CourseCard = ({ course, viewMode }) => {
  // Transform course data to match your backend structure
  const courseData = course.course || course
  
  return (
    <div className={`card overflow-hidden hover:shadow-lg transition-shadow duration-300 ${
      viewMode === 'list' ? 'flex' : ''
    }`}>
      <div className={`relative ${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''}`}>
        <img 
          src={courseData.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}
          alt={courseData.title}
          className={`w-full object-cover ${viewMode === 'list' ? 'h-32' : 'h-48'}`}
        />
        <div className="absolute top-4 right-4 bg-primary-500 text-white px-2 py-1 rounded-full text-sm font-medium capitalize">
          {courseData.difficulty_level}
        </div>
      </div>
      
      <div className="p-6 flex-1">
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
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Clock size={16} />
              <span>{courseData.duration_hours}h</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users size={16} />
              <span>{courseData.total_enrollments || 0} students</span>
            </div>
          </div>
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
}

export default CoursesPage