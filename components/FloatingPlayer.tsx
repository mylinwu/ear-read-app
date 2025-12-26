import Slider from '@react-native-community/slider';
import { usePathname } from 'expo-router';
import { ListMusic, Pause, Play, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppStore } from '../stores/useAppStore';
import { useAudio } from './AudioProvider';
import { PlaylistDrawer } from './PlaylistDrawer';

export const FloatingPlayer = () => {
  const { player, isPlaying, isLoading, currentTime, duration } = useAudio();
  const { playlist, currentTrackIndex, playbackSpeed, setPlaybackSpeed, clearPlaylist } = useAppStore();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [slidingValue, setSlidingValue] = useState(0);
  const pathname = usePathname();
  
  // 使用 ref 跟踪最后一次 seek 的目标值，防止抖动
  const lastSeekValue = useRef<number | null>(null);

  const currentTrack = playlist[currentTrackIndex];

  // 动态同步倍速
  useEffect(() => {
    if (player) {
      try {
        if (typeof (player as any).setPlaybackRate === 'function') {
          (player as any).setPlaybackRate(playbackSpeed);
        } else {
          (player as any).playbackRate = playbackSpeed;
        }
      } catch (_) {}
    }
  }, [playbackSpeed, player, isPlaying, currentTrack]);

  // 当 currentTime 更新时，如果接近 lastSeekValue，则清除 seek 锁定
  useEffect(() => {
    if (lastSeekValue.current !== null) {
      if (Math.abs(currentTime - lastSeekValue.current) < 2) {
        lastSeekValue.current = null;
      }
    }
  }, [currentTime]);

  if (!currentTrack) return null;

  // 格式化时间：支持小时
  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs) || secs < 0) return "0:00";
    const totalSeconds = Math.floor(secs);
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      player?.pause();
    } else {
      player?.play();
      try {
        if (typeof (player as any).setPlaybackRate === 'function') {
          (player as any).setPlaybackRate(playbackSpeed);
        } else {
          (player as any).playbackRate = playbackSpeed;
        }
      } catch (_) {}
    }
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 1.75, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);
  };

  const handleSlidingComplete = (value: number) => {
    lastSeekValue.current = value;
    // expo-audio seekTo 接受秒
    player?.seekTo(value);
    // 延迟清除 sliding 状态，避免抖动
    setTimeout(() => {
      setIsSliding(false);
    }, 300);
  };

  // 调整高度
  const isTabPage = pathname === '/' || pathname === '/settings' || pathname.includes('(tabs)');
  const bottomMargin = isTabPage ? 65 : 12;

  // 显示值逻辑：滑动时显示滑动值，seek 后短暂显示 seek 目标值
  const displayTime = isSliding 
    ? slidingValue 
    : (lastSeekValue.current !== null ? lastSeekValue.current : currentTime);

  return (
    <View style={[styles.container, { bottom: bottomMargin }]}>
      <View style={styles.mainContent}>
        <View style={styles.infoContainer}>
          <Text style={styles.trackTitle} numberOfLines={1}>{currentTrack.title}</Text>
          <Text style={styles.courseTitle} numberOfLines={1}>{currentTrack.courseTitle}</Text>
        </View>

        <View style={styles.rightActions}>
          <TouchableOpacity style={styles.playBtn} onPress={handleTogglePlay}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : isPlaying ? (
              <Pause size={22} color="#FFF" fill="#FFF" />
            ) : (
              <Play size={22} color="#FFF" fill="#FFF" />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.speedBtn} onPress={cycleSpeed}>
            <Text style={styles.speedLabel}>{playbackSpeed}x</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconBtn} onPress={() => setDrawerVisible(true)}>
            <ListMusic size={22} color="#333" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconBtn} onPress={() => clearPlaylist()}>
            <X size={22} color="#999" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.timeText}>{formatTime(displayTime)}</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration > 0 ? duration : 1}
          value={isSliding ? slidingValue : (lastSeekValue.current ?? currentTime)}
          onValueChange={(val) => {
            setIsSliding(true);
            setSlidingValue(val);
          }}
          onSlidingComplete={handleSlidingComplete}
          minimumTrackTintColor="#007AFF"
          maximumTrackTintColor="#F0F0F0"
          thumbTintColor="#007AFF"
        />
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>

      <PlaylistDrawer 
        visible={drawerVisible} 
        onClose={() => setDrawerVisible(false)} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  mainContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoContainer: {
    flex: 1,
    marginRight: 8,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  courseTitle: {
    fontSize: 11,
    color: '#888',
    marginTop: 1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  playBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  speedBtn: {
    width: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#007AFF',
  },
  iconBtn: {
    padding: 6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  slider: {
    flex: 1,
    height: 30,
    marginHorizontal: 4,
  },
  timeText: {
    fontSize: 10,
    color: '#999',
    width: 42, // 扩大以支持 H:MM:SS 格式
    textAlign: 'center',
    fontFamily: 'monospace',
  }
});
