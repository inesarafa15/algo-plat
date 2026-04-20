import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface StudentState {
  name: string | null
  sessionCode: string | null
  setStudent: (name: string, sessionCode: string) => void
  clear: () => void
}

export const useStudentStore = create<StudentState>()(
  persist(
    (set) => ({
      name: null,
      sessionCode: null,
      setStudent: (name, sessionCode) => set({ name, sessionCode }),
      clear: () => set({ name: null, sessionCode: null }),
    }),
    { name: 'student-session' }
  )
)
