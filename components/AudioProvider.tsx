import { AudioPlayer, AudioSource, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { createContext, useContext, useEffect } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { getAudioUri } from '../utils/audio-cache';
import { getBaseUrl, getResourceUrl } from '../utils/url';

interface AudioContextType {
  player: AudioPlayer;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number; // 秒
  duration: number;    // 秒
  playNext: () => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const playlist = useAppStore(s => s.playlist);
  const currentTrackIndex = useAppStore(s => s.currentTrackIndex);
  const setCurrentTrackIndex = useAppStore(s => s.setCurrentTrackIndex);
  const playbackSpeed = useAppStore(s => s.playbackSpeed);
  const subscription = useAppStore(s => s.subscription);
  const updateProgress = useAppStore(s => s.updateProgress);
  const markAsLearned = useAppStore(s => s.markAsLearned);
  const courseProgress = useAppStore(s => s.courseProgress);

  const currentTrack = playlist[currentTrackIndex];
  
  const player = useAudioPlayer('');
  const status = useAudioPlayerStatus(player);
  const lastLoadedId = React.useRef<string | null>(null);

  const loadTrack = React.useCallback(async (track: any) => {
    if (!subscription?.url || track.id === lastLoadedId.current) return;
    
    try {
      lastLoadedId.current = track.id;
      const baseUrl = getBaseUrl(subscription.url);
      const remoteUrl = getResourceUrl(baseUrl, track.courseTitle, track.audio_file!);
      const uri = await getAudioUri(track.id, remoteUrl);

      player.replace({ uri } as AudioSource);

      // 需求 7.5: 音频播放前，查找是否有播放过时间记录
      const progress = courseProgress[track.courseId];
      const savedTime = progress?.playbackPositions[track.id] || 0;
      
      if (savedTime > 0) {
        // expo-audio seekTo 接受秒
        player.seekTo(savedTime);
      }

      player.play();
    } catch (error) {
      console.error('Error loading track:', error);
      lastLoadedId.current = null;
    }
  }, [subscription?.url, player, courseProgress]);

  const handlePlaybackFinished = React.useCallback((track: any) => {
    if (!track) return;
    markAsLearned(track.courseId, track.id);
    
    if (currentTrackIndex < playlist.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    } else {
      player.pause();
    }
  }, [currentTrackIndex, markAsLearned, playlist.length, setCurrentTrackIndex, player]);

  // 监听轨道切换
  useEffect(() => {
    if (currentTrack && subscription?.url) {
      if (currentTrack.id !== lastLoadedId.current) {
        loadTrack(currentTrack);
      }
    } else {
      player.pause();
      lastLoadedId.current = null;
    }
  }, [currentTrack, subscription?.url, player, loadTrack]);

  // 监听倍速
  useEffect(() => {
    if (!player) return;
    try {
      (player as any).playbackRate = playbackSpeed;
    } catch (e) {
      console.warn('Failed to set playbackRate:', e);
    }
  }, [playbackSpeed, player]);

  // 定时记录进度
  const progressRef = React.useRef({ updateProgress, courseProgress });
  useEffect(() => {
    progressRef.current = { updateProgress, courseProgress };
  }, [updateProgress, courseProgress]);

  // 每秒更新一次（基于整数秒变化）
  const currentTimeSec = Math.floor(status.currentTime);
  useEffect(() => {
    if (status.playing && currentTrack) {
      progressRef.current.updateProgress(currentTrack.courseId, {
        lastPlayedResourceId: currentTrack.id,
        playbackPositions: {
          ...(progressRef.current.courseProgress[currentTrack.courseId]?.playbackPositions || {}),
          [currentTrack.id]: status.currentTime
        }
      });
    }
  }, [currentTimeSec, status.playing, currentTrack]);

  // 处理播放结束
  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (data: any) => {
      if (data.didJustFinish) {
        handlePlaybackFinished(currentTrack);
      }
    });
    return () => sub.remove();
  }, [player, currentTrack, handlePlaybackFinished]);

  const playNext = () => {
    if (currentTrackIndex < playlist.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    }
  };

  return (
    <AudioContext.Provider value={{
      player,
      isPlaying: status.playing,
      isLoading: status.isBuffering,
      // expo-audio status 直接返回秒，无需转换
      currentTime: status.currentTime || 0,
      duration: status.duration || 0,
      playNext
    }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};
