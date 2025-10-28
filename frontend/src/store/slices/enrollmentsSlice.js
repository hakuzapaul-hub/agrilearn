import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { enrollmentsAPI } from '../../services/api'

export const fetchUserEnrollments = createAsyncThunk(
  'enrollments/fetchUserEnrollments',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await enrollmentsAPI.getUserEnrollments(userId)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch enrollments')
    }
  }
)

const enrollmentsSlice = createSlice({
  name: 'enrollments',
  initialState: {
    enrollments: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserEnrollments.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchUserEnrollments.fulfilled, (state, action) => {
        state.isLoading = false
        state.enrollments = action.payload.enrollments
      })
      .addCase(fetchUserEnrollments.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  },
})

export const { clearError } = enrollmentsSlice.actions
export default enrollmentsSlice.reducer