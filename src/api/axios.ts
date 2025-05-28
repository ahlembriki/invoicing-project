import _axios from 'axios';
import { auth } from './auth';

const BASE_URL =
  typeof window !== 'undefined' ? process.env.NEXT_PUBLIC_BASE_URL : process.env.BASE_URL;

const axios = _axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

axios.interceptors.request.use(
  function (config) {
    const locale = typeof window !== 'undefined' ? window.localStorage.getItem('locale') : 'fr';
    config.headers['x-custom-lang'] = locale;

    const accessToken = localStorage.getItem('access_token');
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }

    return config;
  },
  function (err) {
    return Promise.reject(err);
  }
);

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (token) {
      promise.resolve(token);
    } else {
      promise.reject(error);
    }
  });
  failedQueue = [];
};
axios.interceptors.response.use(
  function (response) {
    return response;
  },
  async function (error) {
    const originalRequest = error.config;

    const isRefreshRequest = originalRequest.url.includes('auth/refresh-token');
    const isAuthRequest = originalRequest.url.includes('auth/login') || originalRequest.url.includes('auth/register') || originalRequest.url.includes('auth/reset-password');

    if (error.response?.status === 401 && !originalRequest._retry && !isRefreshRequest && !isAuthRequest) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = 'Bearer ' + token;
            return axios(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newAccessToken = await auth.refreshAccessToken();

        if (!newAccessToken) throw new Error('No new token returned');

        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return axios(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        auth.logout(); // maintenant, ça ne sera déclenché que dans les bons cas
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);


export default axios;
