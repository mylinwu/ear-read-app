import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Headset } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { useAppStore } from '../../stores/useAppStore';
import { getBaseUrl, getResourceUrl } from '../../utils/url';

export default function EpisodeDetailScreen() {
  const { id, courseId } = useLocalSearchParams<{ id: string, courseId: string }>();
  const { subscription, playlist, currentTrackIndex, setPlaylist, markAsLearned } = useAppStore();
  const router = useRouter();
  
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const markLearnedTimer = useRef<any>(null);

  const course = useMemo(() => 
    subscription?.courses.find(c => c.id === courseId), 
  [subscription, courseId]);

  const episodeIndex = useMemo(() => 
    course?.resources.findIndex(r => r.id === id) ?? -1,
  [course, id]);

  const episode = course?.resources[episodeIndex];
  const nextEpisode = course?.resources[episodeIndex + 1];
  const prevEpisode = course?.resources[episodeIndex - 1];

  const isCurrentPlaying = useMemo(() => {
    const current = playlist[currentTrackIndex];
    return current?.id === id && current?.courseId === courseId;
  }, [playlist, currentTrackIndex, id, courseId]);

  useEffect(() => {
    if (episode?.content_file && subscription?.url) {
      const baseUrl = getBaseUrl(subscription.url);
      const contentUrl = getResourceUrl(baseUrl, course!.title, episode.content_file);
      
      setLoading(true);
      fetch(contentUrl)
        .then(res => res.text())
        .then(text => setContent(text))
        .catch(_ => setContent('内容加载失败'))
        .finally(() => setLoading(false));
    } else {
      setContent('暂无正文内容');
      setLoading(false);
    }
  }, [episode, subscription, course]);

  // 需求：文章滑动到底部自动标记“已学完”
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 100; // 距离底部100像素触发
    const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;

    if (isCloseToBottom && courseId && id) {
        // 使用防抖或仅触发一次
        if (!markLearnedTimer.current) {
            markLearnedTimer.current = setTimeout(() => {
                markAsLearned(courseId, id);
            }, 500);
        }
    }
  };

  const handleHeadsetClick = () => {
    if (!episode || !course) return;
    // 需求：右上角的收听图标点击后，应该清空播放列表，播放当前音频
    const item = {
      ...episode,
      courseId: course.id,
      courseTitle: course.title
    };
    setPlaylist([item], 0);
  };

  if (!course || !episode) return <View style={styles.container}><Text>内容未找到</Text></View>;

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: episode.title,
          headerRight: () => (
            <TouchableOpacity style={styles.headerIcon} onPress={handleHeadsetClick}>
              <Headset color={isCurrentPlaying ? "#007AFF" : "#666"} size={22} />
            </TouchableOpacity>
          )
        }} 
      />

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={400}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 50 }} />
        ) : (
          <Markdown style={markdownStyles}>
            {content}
          </Markdown>
        )}

        <View style={styles.navButtons}>
          {prevEpisode ? (
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => router.replace(`/episode/${prevEpisode.id}?courseId=${courseId}`)}
            >
              <ChevronLeft size={20} color="#007AFF" />
              <Text style={styles.navButtonText}>上一篇</Text>
            </TouchableOpacity>
          ) : <View style={{ flex: 1 }} />}

          {nextEpisode ? (
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => router.replace(`/episode/${nextEpisode.id}?courseId=${courseId}`)}
            >
              <Text style={styles.navButtonText}>下一篇</Text>
              <ChevronRight size={20} color="#007AFF" />
            </TouchableOpacity>
          ) : <View style={{ flex: 1 }} />}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FBFBFC',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 160,
  },
  headerIcon: {
    padding: 8,
  },
  navButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 60,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingTop: 30,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  navButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 8,
  }
});

const markdownStyles = StyleSheet.create({
  body: {
    fontSize: 18,
    lineHeight: 32, // 增大行高
    color: '#2C3E50',
  },
  heading1: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A1A1A',
    marginTop: 32, // 增大间距
    marginBottom: 24,
    lineHeight: 42, // 增大行高
    letterSpacing: -0.5,
  },
  heading2: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C3E50',
    marginTop: 40,
    marginBottom: 20,
    lineHeight: 34,
  },
  paragraph: {
    marginBottom: 24,
    letterSpacing: 0.2,
  },
  blockquote: {
    backgroundColor: '#F1F3F5',
    borderLeftColor: '#007AFF',
    borderLeftWidth: 5,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginVertical: 24,
    borderRadius: 8,
  },
  code_inline: {
    backgroundColor: '#EBEEF1',
    color: '#D6336C',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'monospace',
    fontSize: 16,
  },
  link: {
    color: '#007AFF',
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  list_item: {
    marginBottom: 12,
  },
  bullet_list: {
    marginVertical: 16,
  },
  hr: {
    backgroundColor: '#E9ECEF',
    marginVertical: 32,
    height: 1,
  }
});
