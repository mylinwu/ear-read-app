import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Play } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppStore } from '../../stores/useAppStore';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subscription, addToPlaylist, courseProgress } = useAppStore();
  const router = useRouter();

  const course = useMemo(() => 
    subscription?.courses.find(c => c.id === id), 
  [subscription, id]);

  const progress = useMemo(() => 
    course ? courseProgress[course.id] : null,
  [course, courseProgress]);

  if (!course) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>未找到课程内容</Text>
      </View>
    );
  }

  const handlePlayItem = (index: number) => {
    const item = {
      ...course.resources[index],
      courseId: course.id,
      courseTitle: course.title
    };
    addToPlaylist([item], true);
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const isLearned = progress?.learnedResourceIds?.includes(item.id);
    const isLastPlayed = progress?.lastPlayedResourceId === item.id;

    return (
      <View style={styles.resourceItem}>
        <TouchableOpacity 
          style={styles.resourceMain}
          onPress={() => router.push(`/episode/${item.id}?courseId=${id}`)}
        >
          <View style={styles.titleRow}>
            <Text style={[styles.resourceTitle, isLastPlayed && styles.activeText]} numberOfLines={2}>
              {item.title}
            </Text>
            {isLastPlayed && (
              <View style={styles.lastPlayedBadge}>
                <Text style={styles.badgeText}>上次学到</Text>
              </View>
            )}
          </View>
          <View style={styles.metaRow}>
            {isLearned && <Text style={styles.learnedTag}>已学完</Text>}
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.playButton} onPress={() => handlePlayItem(index)}>
          <Play size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: course.title }} />

      <FlatList
        data={course.resources}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  notFound: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
  },
  listContent: {
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 150,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  resourceMain: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  resourceTitle: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    flexShrink: 1,
  },
  activeText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  lastPlayedBadge: {
    backgroundColor: '#E6F2FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  metaRow: {
    marginTop: 6,
  },
  learnedTag: {
    fontSize: 11,
    color: '#4CAF50',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  playButton: {
    padding: 8,
    marginLeft: 8,
  },
});
