import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { UserState, User, Product, Order } from '../types';
import { API_URL } from '../constants';

// Helper to get token from local storage
const storedToken = localStorage.getItem('token');
const storedUser = localStorage.getItem('user');

const initialState: UserState = {
  isAuthenticated: !!storedToken,
  token: storedToken,
  user: storedUser ? JSON.parse(storedUser) : null,
  detailedWishlist: [],
  orders: [],
  loading: false,
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: any, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (credentials: any, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { getState, rejectWithValue }) => {
    const state: any = getState();
    const token = state.auth.token;
    
    try {
      const response = await fetch(`${API_URL}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleWishlist = createAsyncThunk(
  'auth/toggleWishlist',
  async (productId: string, { getState, rejectWithValue }) => {
    const state: any = getState();
    const token = state.auth.token;

    try {
      const response = await fetch(`${API_URL}/user/wishlist`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ productId })
      });
      const data = await response.json(); // Returns updated populated wishlist
      if (!response.ok) throw new Error(data.message);
      return { detailedWishlist: data, productId };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      state.isAuthenticated = false;
      state.token = null;
      state.user = null;
      state.orders = [];
      state.detailedWishlist = [];
    },
  },
  extraReducers: (builder) => {
    // Login
    builder.addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Register
    builder.addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; });
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch Profile
    builder.addCase(fetchUserProfile.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.orders = action.payload.orders;
      state.detailedWishlist = action.payload.user.wishlist; // populated from backend
    });

    // Wishlist
    builder.addCase(toggleWishlist.fulfilled, (state, action) => {
      state.detailedWishlist = action.payload.detailedWishlist;
      if (state.user) {
         // Sync simple list for UI checks
         const index = state.user.wishlist.indexOf(action.payload.productId);
         if (index === -1) state.user.wishlist.push(action.payload.productId);
         else state.user.wishlist.splice(index, 1);
         localStorage.setItem('user', JSON.stringify(state.user));
      }
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;