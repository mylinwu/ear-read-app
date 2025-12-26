import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CourseProgress, PlaylistItem, Subscription } from '../types';

interface AppState {
  // 订阅相关
  subscription: Subscription | null;
  setSubscription: (sub: Subscription) => void;
  clearSubscription: () => void;

  // 进度相关 (courseId -> progress)
  courseProgress: Record<string, CourseProgress>;
  updateProgress: (courseId: string, progress: Partial<CourseProgress>) => void;
  markAsLearned: (courseId: string, resourceId: string) => void;

  // 播放器设置
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;

  // 播放列表
  playlist: PlaylistItem[];
  currentTrackIndex: number;
  setPlaylist: (list: PlaylistItem[], startIndex?: number) => void;
  addToPlaylist: (items: PlaylistItem[], atFirst?: boolean) => void;
  addToPlaylistFirst: (item: PlaylistItem) => void;
  removeFromPlaylist: (index: number) => void;
  clearPlaylist: () => void;
  setCurrentTrackIndex: (index: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      subscription: null,
      courseProgress: {},
      playbackSpeed: 1,
      playlist: [],
      currentTrackIndex: -1,

      setSubscription: (sub) => set({ subscription: sub }),
      clearSubscription: () => set({ subscription: null }),

      updateProgress: (courseId, progress) =>
        set((state) => ({
          courseProgress: {
            ...state.courseProgress,
            [courseId]: {
              ...(state.courseProgress[courseId] || { learnedResourceIds: [], playbackPositions: {} }),
              ...progress,
            },
          },
        })),

      markAsLearned: (courseId, resourceId) =>
        set((state) => {
          const current = state.courseProgress[courseId] || { learnedResourceIds: [], playbackPositions: {} };
          if (current.learnedResourceIds.includes(resourceId)) return state;
          
          // 当标记为已学过时，清除其播放时间记录（按需求 7.3）
          const newPositions = { ...current.playbackPositions };
          delete newPositions[resourceId];

          return {
            courseProgress: {
              ...state.courseProgress,
              [courseId]: {
                ...current,
                learnedResourceIds: [...current.learnedResourceIds, resourceId],
                playbackPositions: newPositions,
              },
            },
          };
        }),

      setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

      setPlaylist: (list, startIndex = 0) => set({ playlist: list, currentTrackIndex: startIndex }),
      
      addToPlaylist: (items, atFirst = false) => set((state) => {
        if (atFirst) {
          return {
            playlist: [...items, ...state.playlist],
            currentTrackIndex: 0
          };
        } else {
          return {
            playlist: [...state.playlist, ...items],
            // 保持当前索引
          };
        }
      }),

      addToPlaylistFirst: (item) => set((state) => ({
        playlist: [item, ...state.playlist],
        currentTrackIndex: 0
      })),

      removeFromPlaylist: (index) => set((state) => {
        const newList = [...state.playlist];
        newList.splice(index, 1);
        let newIndex = state.currentTrackIndex;
        if (index < state.currentTrackIndex) {
          newIndex--;
        } else if (index === state.currentTrackIndex) {
          // 如果删除的是当前播放项，逻辑由播放器组件处理是否停止
          newIndex = -1; 
        }
        return { playlist: newList, currentTrackIndex: newIndex };
      }),

      clearPlaylist: () => set({ playlist: [], currentTrackIndex: -1 }),
      
      setCurrentTrackIndex: (index) => set({ currentTrackIndex: index }),
    }),
    {
      name: 'ear-read-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
