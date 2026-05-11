import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user:         null,
      accessToken:  null,
      refreshToken: null,
      isAuthed:     false,

      setTokens: (access, refresh) => set({
        accessToken: access,
        refreshToken: refresh,
        isAuthed: !!access,
      }),
      setUser: (user) => set({ user }),
      logout:  () => set({ user: null, accessToken: null, refreshToken: null, isAuthed: false }),
    }),
    {
      name: 'zarrin-auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
