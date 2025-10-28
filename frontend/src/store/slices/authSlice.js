import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authAPI } from '../../services/api'

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      console.log('🔄 AuthSlice: Starting login for:', credentials.email)
      
      const response = await authAPI.login(credentials)
      console.log('✅ AuthSlice: Login API response:', response)
      
      // FIX: Access data from axios response
      const responseData = response.data
      
      if (!responseData) {
        throw new Error('Invalid response format from server')
      }
      
      const { token, user } = responseData
      
      // Validate required fields
      if (!token || !user) {
        throw new Error('Missing token or user data in response')
      }
      
      // Store in localStorage
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      console.log('✅ AuthSlice: Login successful, user stored')
      
      return responseData
      
    } catch (error) {
      console.error('❌ AuthSlice: Login failed:', error)
      
      let errorMessage = 'Login failed'
      
      if (error.response) {
        errorMessage = error.response.data?.error || `Server error: ${error.response.status}`
      } else if (error.request) {
        errorMessage = 'Network error: Cannot connect to server'
      } else {
        errorMessage = error.message || 'Login failed'
      }
      
      return rejectWithValue(errorMessage)
    }
  }
)

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      console.log('🔄 AuthSlice: Starting registration for:', userData.email)
      
      const response = await authAPI.register(userData)
      console.log('✅ AuthSlice: Registration API response:', response)
      
      // FIX: Access data from axios response
      const responseData = response.data
      
      if (!responseData) {
        throw new Error('Invalid response format from server')
      }
      
      const { token, user } = responseData
      
      if (!token || !user) {
        throw new Error('Missing token or user data in response')
      }
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      console.log('✅ AuthSlice: Registration successful')
      
      return responseData
      
    } catch (error) {
      console.error('❌ AuthSlice: Registration failed:', error)
      
      let errorMessage = 'Registration failed'
      
      if (error.response) {
        errorMessage = error.response.data?.error || `Server error: ${error.response.status}`
      } else if (error.request) {
        errorMessage = 'Network error: Cannot connect to server'
      } else {
        errorMessage = error.message || 'Registration failed'
      }
      
      return rejectWithValue(errorMessage)
    }
  }
)

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authAPI.updateProfile(profileData)
      
      // FIX: Access data from axios response
      if (response.data && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user))
        return response.data
      } else {
        throw new Error('Invalid response format')
      }
      
    } catch (error) {
      console.error('❌ AuthSlice: Profile update failed:', error)
      return rejectWithValue(
        error.response?.data?.error || 
        error.message || 
        'Profile update failed'
      )
    }
  }
)

// Safe localStorage parsing function
const safeParseJSON = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key)
    if (item === null || item === 'undefined' || item === 'null') {
      return defaultValue
    }
    return JSON.parse(item)
  } catch (error) {
    console.error(`❌ Error parsing ${key} from localStorage:`, error)
    // Clear invalid data
    localStorage.removeItem(key)
    return defaultValue
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: safeParseJSON('user'), // FIX: Use safe parsing
    token: localStorage.getItem('token'), // token is already a string
    isLoading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      console.log('🚪 AuthSlice: Logging out')
      state.user = null
      state.token = null
      state.error = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
    clearError: (state) => {
      state.error = null
    },
    initializeAuth: (state) => {
      // FIX: Safe initialization
      const token = localStorage.getItem('token')
      const user = safeParseJSON('user')
      
      if (token && user) {
        state.token = token
        state.user = user
        console.log('✅ AuthSlice: Initialized from localStorage')
      } else {
        // Clear any invalid data
        if (token && !user) {
          localStorage.removeItem('token')
        }
        if (!token && user) {
          localStorage.removeItem('user')
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        console.log('⏳ AuthSlice: Login pending')
        state.isLoading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        console.log('🎉 AuthSlice: Login fulfilled', action.payload.user)
        state.isLoading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(login.rejected, (state, action) => {
        console.log('💥 AuthSlice: Login rejected', action.payload)
        state.isLoading = false
        state.error = action.payload
        state.user = null
        state.token = null
      })
      
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.user = null
        state.token = null
      })
      
      // Update Profile
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { logout, clearError, initializeAuth } = authSlice.actions
export default authSlice.reducer