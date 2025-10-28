import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSelector, useDispatch } from 'react-redux'
import { updateProfile } from '../store/slices/authSlice'
import { enrollmentsAPI, uploadAPI } from '../services/api'
import {
  User,
  Mail,
  BookOpen,
  Award,
  Calendar,
  Edit3,
  Save,
  X,
  Upload,
  Camera
} from 'lucide-react'

const ProfilePage = () => {
  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const [enrollments, setEnrollments] = useState([])
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [profileImage, setProfileImage] = useState(user?.profileImage || user?.profile_image)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm()

  useEffect(() => {
    if (user) {
      // Set form values with proper field names for your backend
      setValue('firstName', user.firstName || user.first_name)
      setValue('lastName', user.lastName || user.last_name)
      setValue('email', user.email)
      setValue('bio', user.bio || '')
      setValue('specialization', user.specialization || '')
      setValue('experienceYears', user.experienceYears || user.experience_years || '')
      setProfileImage(user.profileImage || user.profile_image)
    }
    fetchEnrollments()
  }, [user, setValue])

  const fetchEnrollments = async () => {
    if (!user) return
    try {
      const response = await enrollmentsAPI.getUserEnrollments(user.id)
      setEnrollments(response.data.enrollments || [])
    } catch (error) {
      console.error('Failed to fetch enrollments:', error)
    }
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    try {
      setIsLoading(true)
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await uploadAPI.uploadFile(formData)
      const newProfileImage = response.data.fileUrl
      setProfileImage(newProfileImage)
      
      // Update profile with new image - match your backend field name
      await dispatch(updateProfile({ profileImage: newProfileImage })).unwrap()
    } catch (error) {
      console.error('Failed to upload image:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      // Transform data to match your backend API expectations
      const profileData = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        bio: data.bio,
        specialization: data.specialization,
        experienceYears: data.experienceYears
      }
      
      await dispatch(updateProfile(profileData)).unwrap()
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to update profile:', error)
    }
  }

  const handleCancel = () => {
    reset()
    setIsEditing(false)
  }

  // Format date for member since
  const formatMemberSince = (dateString) => {
    if (!dateString) return '2024'
    const date = new Date(dateString)
    return date.getFullYear().toString()
  }

  const stats = [
    {
      icon: BookOpen,
      label: 'Courses Enrolled',
      value: enrollments.length
    },
    {
      icon: Award,
      label: 'Courses Completed',
      value: enrollments.filter(e => e.completed_at).length
    },
    {
      icon: Calendar,
      label: 'Member Since',
      value: formatMemberSince(user?.createdAt || user?.created_at)
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account information and learning progress</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <Edit3 size={16} />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCancel}
                      className="btn-secondary flex items-center space-x-2"
                    >
                      <X size={16} />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleSubmit(onSubmit)}
                      disabled={!isDirty || isLoading}
                      className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save size={16} />
                      <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-start space-x-6">
                {/* Profile Image */}
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-2xl font-bold relative overflow-hidden">
                    {profileImage ? (
                      <img 
                        src={profileImage} 
                        alt={user?.firstName || user?.first_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={32} />
                    )}
                  </div>
                  
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                      <Camera size={16} className="text-gray-600" />
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isLoading}
                      />
                    </label>
                  )}
                </div>

                {/* Form */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    {isEditing ? (
                      <input
                        {...register('firstName', { required: 'First name is required' })}
                        type="text"
                        className="input-field"
                        disabled={isLoading}
                      />
                    ) : (
                      <div className="text-gray-900 font-medium">{user?.firstName || user?.first_name}</div>
                    )}
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    {isEditing ? (
                      <input
                        {...register('lastName', { required: 'Last name is required' })}
                        type="text"
                        className="input-field"
                        disabled={isLoading}
                      />
                    ) : (
                      <div className="text-gray-900 font-medium">{user?.lastName || user?.last_name}</div>
                    )}
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    {isEditing ? (
                      <input
                        {...register('email', { 
                          required: 'Email is required',
                          pattern: {
                            value: /^\S+@\S+$/i,
                            message: 'Invalid email address'
                          }
                        })}
                        type="email"
                        className="input-field"
                        disabled={isLoading}
                      />
                    ) : (
                      <div className="text-gray-900 font-medium flex items-center space-x-2">
                        <Mail size={16} className="text-gray-400" />
                        <span>{user?.email}</span>
                      </div>
                    )}
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                    )}
                  </div>

                  {(user?.role === 'instructor' || user?.role === 'admin') && (
                    <>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Bio
                        </label>
                        {isEditing ? (
                          <textarea
                            {...register('bio')}
                            rows={3}
                            className="input-field"
                            disabled={isLoading}
                            placeholder="Tell us about your experience and expertise..."
                          />
                        ) : (
                          <div className="text-gray-700">{user?.bio || 'No bio provided'}</div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Specialization
                        </label>
                        {isEditing ? (
                          <input
                            {...register('specialization')}
                            type="text"
                            className="input-field"
                            disabled={isLoading}
                            placeholder="e.g., Organic Farming, Crop Science"
                          />
                        ) : (
                          <div className="text-gray-700">{user?.specialization || 'Not specified'}</div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Years of Experience
                        </label>
                        {isEditing ? (
                          <input
                            {...register('experienceYears', { 
                              valueAsNumber: true,
                              min: { value: 0, message: 'Must be positive' },
                              max: { value: 50, message: 'Maximum 50 years' }
                            })}
                            type="number"
                            className="input-field"
                            disabled={isLoading}
                            min="0"
                            max="50"
                          />
                        ) : (
                          <div className="text-gray-700">
                            {user?.experienceYears || user?.experience_years 
                              ? `${user.experienceYears || user.experience_years} years` 
                              : 'Not specified'
                            }
                          </div>
                        )}
                        {errors.experienceYears && (
                          <p className="mt-1 text-sm text-red-600">{errors.experienceYears.message}</p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Learning Stats */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Learning Statistics</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, index) => {
                  const Icon = stat.icon
                  return (
                    <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="bg-primary-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Icon size={24} className="text-primary-600" />
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Account Type */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Account Type</h3>
              <div className="flex items-center space-x-3 p-3 bg-primary-50 rounded-lg border border-primary-200">
                <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
                  <User size={20} className="text-white" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 capitalize">{user?.role}</div>
                  <div className="text-sm text-gray-600">
                    {user?.role === 'instructor' || user?.role === 'admin' 
                      ? 'Can create and manage courses' 
                      : 'Access to all learning materials'
                    }
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Enrollments */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Recent Courses</h3>
              <div className="space-y-3">
                {enrollments.slice(0, 3).map((enrollment) => (
                  <div key={enrollment.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                    <img 
                      src={enrollment.thumbnail_url || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&q=80'}
                      alt={enrollment.title}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">{enrollment.title}</h4>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary-500 h-2 rounded-full" 
                            style={{ width: `${enrollment.progress_percentage || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-600">{Math.round(enrollment.progress_percentage || 0)}%</span>
                      </div>
                    </div>
                  </div>
                ))}
                {enrollments.length === 0 && (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No courses enrolled yet
                  </div>
                )}
              </div>
            </div>

            {/* Security */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Security</h3>
              <button className="w-full btn-secondary text-sm">
                Change Password
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage