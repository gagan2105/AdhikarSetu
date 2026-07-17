import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useSessionStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      preferredLanguage: 'hi-IN',

      setLanguage: (lang) => set({ preferredLanguage: lang }),
      
      login: (user, accessToken) => set({ user, accessToken }),
      
      startGuest: (guestId, guestToken) => set({
        user: {
          guestId,
          isGuest: true,
          name: 'Guest Citizen',
          role: 'citizen'
        },
        accessToken: guestToken
      }),

      setAccessToken: (token) => set({ accessToken: token }),

      logout: () => set({ user: null, accessToken: null })
    }),
    {
      name: 'adhikarsetu-session',
      getStorage: () => localStorage
    }
  )
);
