import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Flight, Passenger, SearchParams, User, Booking } from '../types';

interface BookingStore {
  // Auth
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;

  // Search & booking flow
  searchParams: SearchParams | null;
  selectedOutbound: Flight | null;
  selectedReturn: Flight | null;
  passengers: Passenger[];
  step: number;
  lastBooking: Booking | null;

  setSearchParams: (p: SearchParams) => void;
  setSelectedOutbound: (f: Flight | null) => void;
  setSelectedReturn: (f: Flight | null) => void;
  setPassengers: (p: Passenger[]) => void;
  setStep: (s: number) => void;
  setLastBooking: (b: Booking) => void;
  resetBooking: () => void;
}

export const useBookingStore = create<BookingStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      searchParams: null,
      selectedOutbound: null,
      selectedReturn: null,
      passengers: [],
      step: 0,
      lastBooking: null,

      setAuth: (user, token) => {
        localStorage.setItem('gl_token', token);
        localStorage.setItem('gl_user', JSON.stringify(user));
        set({ user, token });
      },
      logout: () => {
        localStorage.removeItem('gl_token');
        localStorage.removeItem('gl_user');
        set({ user: null, token: null });
      },

      setSearchParams: (searchParams) => set({ searchParams }),
      setSelectedOutbound: (selectedOutbound) => set({ selectedOutbound }),
      setSelectedReturn: (selectedReturn) => set({ selectedReturn }),
      setPassengers: (passengers) => set({ passengers }),
      setStep: (step) => set({ step }),
      setLastBooking: (lastBooking) => set({ lastBooking }),
      resetBooking: () =>
        set({
          selectedOutbound: null,
          selectedReturn: null,
          passengers: [],
          step: 0,
        }),
    }),
    {
      name: 'greenline-store',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
