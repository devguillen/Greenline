import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gl_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gl_token');
      localStorage.removeItem('gl_user');
    }
    return Promise.reject(err);
  }
);

export default api;

// Airport endpoints
export const searchAirports = (q: string) =>
  api.get('/airports', { params: { q } }).then(r => r.data);

// Flight endpoints
export const searchFlights = (params: Record<string, string | number>) =>
  api.get('/flights/search', { params }).then(r => r.data);

export const getFlightDetails = (id: string) =>
  api.get(`/flights/${id}`).then(r => r.data);

// Auth endpoints
export const login = (email: string, password: string) =>
  api.post('/auth/login', { email, password }).then(r => r.data);

export const register = (data: Record<string, unknown>) =>
  api.post('/auth/register', data).then(r => r.data);

export const getMe = () =>
  api.get('/auth/me').then(r => r.data);

// Booking endpoints
export const createBooking = (data: Record<string, unknown>) =>
  api.post('/bookings', data).then(r => r.data);

export const getMyBookings = () =>
  api.get('/bookings').then(r => r.data);

export const getBookingByCode = (code: string) =>
  api.get(`/bookings/${code}`).then(r => r.data);

export const cancelBooking = (id: string) =>
  api.put(`/bookings/${id}/cancel`).then(r => r.data);
