import { Trash2, X } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppStore } from '../stores/useAppStore';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PlaylistDrawerProps {
  visible: boolean;
  onClose: () => void;
}

export const PlaylistDrawer: React.FC<PlaylistDrawerProps> = ({ visible, onClose }) => {
  const { playlist, currentTrackIndex, setCurrentTrackIndex, removeFromPlaylist, clearPlaylist } = useAppStore();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim]);

  const renderItem = ({ item, index }: { item: any, index: number }) => {
    const isPlaying = index === currentTrackIndex;

    return (
      <View style={[styles.item, isPlaying && styles.activeItem]}>
        <TouchableOpacity 
          style={styles.itemMain}
          onPress={() => {
            setCurrentTrackIndex(index);
            onClose();
          }}
        >
          <Text style={[styles.itemTitle, isPlaying && styles.activeText]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.itemCourse} numberOfLines={1}>{item.courseTitle}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromPlaylist(index)}>
          <Trash2 size={18} color="#999" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        
        <Animated.View style={[styles.content, { 
          transform: [{ translateY: slideAnim }],
        }]}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>正在播放</Text>
              <Text style={styles.subtitle}>{playlist.length} 首节目</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={() => clearPlaylist()} style={styles.clearBtn}>
                <Trash2 size={20} color="#FF3B30" />
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <X size={24} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={playlist}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  content: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '75%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  subtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  clearBtn: {
    padding: 8,
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
  },
  closeBtn: {
    padding: 4,
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
    backgroundColor: '#FAFAFA',
  },
  activeItem: {
    backgroundColor: '#F0F7FF',
    borderWidth: 1,
    borderColor: '#D0E7FF',
  },
  itemMain: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  activeText: {
    color: '#007AFF',
  },
  itemCourse: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  removeBtn: {
    padding: 8,
    marginLeft: 8,
  }
});
