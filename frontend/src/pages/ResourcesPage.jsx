import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { resourcesAPI } from '../services/api'
import {
  Search,
  Filter,
  Download,
  Eye,
  FileText,
  Video,
  BookOpen,
  Grid,
  List,
  X
} from 'lucide-react'

const ResourcesPage = () => {
  const { user } = useSelector((state) => state.auth)
  const [resources, setResources] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    type: '',
    page: 1,
    limit: 12
  })
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState('grid')

  useEffect(() => {
    fetchResources()
  }, [filters])

  const fetchResources = async () => {
    try {
      const response = await resourcesAPI.getResources(filters)
      setResources(response.data.resources)
    } catch (error) {
      console.error('Failed to fetch resources:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1
    }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      type: '',
      page: 1,
      limit: 12
    })
  }

  const handleDownload = async (resourceId) => {
    // Implement download logic
    console.log('Download resource:', resourceId)
  }

  const categories = [
    'Crop Production',
    'Soil Management',
    'Organic Farming',
    'Livestock',
    'Pest Control',
    'Irrigation',
    'Sustainable Farming',
    'Agricultural Technology'
  ]

  const resourceTypes = [
    { value: 'article', label: 'Articles', icon: FileText },
    { value: 'video', label: 'Videos', icon: Video },
    { value: 'guide', label: 'Guides', icon: BookOpen },
    { value: 'template', label: 'Templates', icon: FileText },
    { value: 'tool', label: 'Tools', icon: BookOpen }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Resource Library</h1>
          <p className="text-gray-600">
            Access free agricultural resources, guides, and learning materials
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search resources..."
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

                {/* Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Resource Type</label>
                  <select
                    value={filters.type}
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Types</option>
                    {resourceTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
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

        {/* Resource Types Quick Filter */}
        <div className="flex flex-wrap gap-4 mb-8">
          {resourceTypes.map((type) => {
            const Icon = type.icon
            return (
              <button
                key={type.value}
                onClick={() => handleFilterChange('type', type.value)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors duration-200 ${
                  filters.type === type.value
                    ? 'bg-primary-500 text-white border-primary-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                }`}
              >
                <Icon size={18} />
                <span>{type.label}</span>
              </button>
            )
          })}
        </div>

        {/* Resources Grid/List */}
        {isLoading ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <ResourceCardSkeleton key={n} viewMode={viewMode} />
            ))}
          </div>
        ) : (
          <>
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {resources.map((resource) => (
                <ResourceCard 
                  key={resource.id} 
                  resource={resource} 
                  viewMode={viewMode}
                  onDownload={handleDownload}
                />
              ))}
            </div>

            {/* No Results */}
            {resources.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📚</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No resources found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search criteria or browse all resources.</p>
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
      </div>
    </div>
  )
}

const ResourceCard = ({ resource, viewMode, onDownload }) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case 'article': return FileText
      case 'video': return Video
      case 'guide': return BookOpen
      case 'template': return FileText
      case 'tool': return BookOpen
      default: return FileText
    }
  }

  const TypeIcon = getTypeIcon(resource.resource_type)

  return (
    <div className={`card overflow-hidden hover:shadow-lg transition-shadow duration-300 ${
      viewMode === 'list' ? 'flex' : ''
    }`}>
      <div className={`relative ${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''}`}>
        <div className={`bg-gradient-to-br from-primary-500 to-primary-600 ${
          viewMode === 'list' ? 'h-32' : 'h-48'
        } flex items-center justify-center`}>
          <TypeIcon size={48} className="text-white" />
        </div>
        <div className="absolute top-4 left-4">
          <span className="bg-white bg-opacity-90 text-primary-600 px-2 py-1 rounded-full text-xs font-medium capitalize">
            {resource.resource_type}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex-1">
        <div className="flex items-start justify-between mb-2">
          <span className="text-sm text-primary-600 font-medium">{resource.category}</span>
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Eye size={14} />
            <span>{resource.view_count}</span>
          </div>
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{resource.title}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{resource.description}</p>
        
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-2">
            <img 
              src={resource.author.image || `https://ui-avatars.com/api/?name=${resource.author.name}&background=16a34a&color=fff`}
              alt={resource.author.name}
              className="w-6 h-6 rounded-full"
            />
            <span>{resource.author.name}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Download size={14} />
            <span>{resource.download_count}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className={`text-sm font-medium ${
            resource.is_free ? 'text-green-600' : 'text-gray-900'
          }`}>
            {resource.is_free ? 'Free' : 'Premium'}
          </span>
          <div className="flex items-center space-x-2">
            {resource.is_free || resource.is_preview ? (
              <button
                onClick={() => onDownload(resource.id)}
                className="btn-primary text-sm flex items-center space-x-1"
              >
                <Download size={16} />
                <span>Download</span>
              </button>
            ) : (
              <button className="btn-secondary text-sm">
                Enroll to Access
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const ResourceCardSkeleton = ({ viewMode }) => (
  <div className={`card p-6 animate-pulse ${viewMode === 'list' ? 'flex' : ''}`}>
    <div className={`bg-gray-200 rounded-lg ${viewMode === 'list' ? 'w-48 h-32 mr-6' : 'h-48 mb-4'}`}></div>
    <div className="flex-1 space-y-2">
      <div className="bg-gray-200 h-4 rounded w-1/4"></div>
      <div className="bg-gray-200 h-4 rounded"></div>
      <div className="bg-gray-200 h-4 rounded w-3/4"></div>
      <div className="bg-gray-200 h-4 rounded w-1/2"></div>
    </div>
  </div>
)

export default ResourcesPage