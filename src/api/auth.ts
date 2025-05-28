import { LoginDto, RegisterDto, ResetPasswordDto } from '@/types';
import axios from './axios';
import { useAuthStore } from '@/stores/authStore';

// Function to save tokens in localStorage
const saveTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('access_token', accessToken);
  localStorage.setItem('refresh_token', refreshToken);
};

// Function to clear tokens from localStorage
const clearTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

const login = async (dto: LoginDto) => {
  const response = await axios.post('public/auth/login', dto);
  const { setPermissions, setRequirePasswordChange } = useAuthStore.getState();

  if (response.status === 200) {
    const {
      access_token,
      refresh_token,
      requirePasswordChange,
      permissions
    } = response.data;

    saveTokens(access_token, refresh_token);
    setPermissions(permissions);
    setRequirePasswordChange(requirePasswordChange);

   
  }

  return response.data;
};


// API call for register
const register = async (dto: RegisterDto) => {
  const response = await axios.post('public/auth/register', dto);
  return response.data;
};

// Function to refresh the access token
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refresh_token');
  const { setPermissions } = useAuthStore.getState();

  if (!refreshToken) {
    logout();
    return;
  }

  try {
    const response = await axios.post('public/auth/refresh-token', {
      refreshToken
    });

    if (response.status === 200 || response.status === 201) {
      const { access_token, refresh_token: newRefreshToken } = response.data;
      saveTokens(access_token, newRefreshToken);
      setPermissions(response.data.permissions);
      return access_token;
    } else {
      logout();
      throw new Error('Failed to refresh token');
    }
  } catch (error) {
    logout();
    throw new Error('Refresh token expired or invalid, logged out');
  }
};

// Function to log out the user
const logout = () => {
  clearTokens();
  useAuthStore.getState().setPermissions([]);
  window.location.href = '/disconnect';
};

const isTokenValid = () => {
  const accessToken = localStorage.getItem('access_token');
  if (!accessToken) return false;
  const payload = JSON.parse(atob(accessToken.split('.')[1]));
  const expiry = payload.exp * 1000;
  return Date.now() < expiry;
};

const getCurrentUserId = () => {
  const accessToken = localStorage.getItem('access_token');
  if (!accessToken) return false;
  const payload = JSON.parse(atob(accessToken.split('.')[1]));
  return payload.sub;
};


const resetpassword = async (dto: ResetPasswordDto) => {
  const response = await axios.post('public/auth/reset-password', dto);
  return response.data;
};


const forgotpassword = async (email:string) => {
  const response = await axios.post('public/auth/forgot-password', {email});
  return response.data;
};

export const auth = {
  login,
  register,
  refreshAccessToken,
  isTokenValid,
  getCurrentUserId,
  logout,
  resetpassword,
  forgotpassword
};
