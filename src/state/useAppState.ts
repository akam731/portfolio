import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type View = 'hub' | 'room' | 'locker' | 'scoreboard'
export type RoomType = 'exp' | 'edu'

interface AppState {
  view: View
  roomType?: RoomType
  openLockerId?: string
  fadeOpacity: number
  isTransitioning: boolean

  // Actions
  setView: (view: View) => void
  setRoomType: (type: RoomType) => void
  openLocker: (id: string) => void
  closeLocker: () => void
  setFadeOpacity: (opacity: number) => void
  setTransitioning: (transitioning: boolean) => void
  goToHub: () => void
  goToRoom: (type: RoomType) => void
  goToScoreboard: () => void
}

export const useAppState = create<AppState>()(
  persist(
    (set, get) => ({
      view: 'hub',
      roomType: undefined,
      openLockerId: undefined,
      fadeOpacity: 0,
      isTransitioning: false,

      setView: (view) => set({ view }),
      setRoomType: (roomType) => set({ roomType }),
      openLocker: (id) => set({ openLockerId: id, view: 'locker' }),
      closeLocker: () => set({ openLockerId: undefined, view: 'room' }),
      setFadeOpacity: (opacity) => set({ fadeOpacity: opacity }),
      setTransitioning: (transitioning) => set({ isTransitioning: transitioning }),
      
      goToHub: () => set({ 
        view: 'hub', 
        roomType: undefined, 
        openLockerId: undefined 
      }),
      
      goToRoom: (type) => set({ 
        view: 'room', 
        roomType: type, 
        openLockerId: undefined 
      }),
      
      goToScoreboard: () => set({ 
        view: 'scoreboard', 
        roomType: undefined, 
        openLockerId: undefined 
      })
    }),
    {
      name: 'portfolio-3d-state',
      partialize: (state) => ({
        view: state.view,
        roomType: state.roomType,
        openLockerId: state.openLockerId
      })
    }
  )
)
