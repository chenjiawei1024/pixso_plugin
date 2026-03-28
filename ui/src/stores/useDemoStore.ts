import { create } from 'zustand'

interface DemoState {
  count: number
  userName: string
  increment: () => void
  decrement: () => void
  setUserName: (name: string) => void
  reset: () => void
}

export const useDemoStore = create<DemoState>((set) => ({
  count: 0,
  userName: 'Guest',
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  setUserName: (name: string) => set({ userName: name }),
  reset: () => set({ count: 0, userName: 'Guest' }),
}))

