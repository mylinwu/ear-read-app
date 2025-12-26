import { ChevronRight, Globe, Trash2 } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppStore } from "../../stores/useAppStore";
import { clearAudioCache } from "../../utils/audio-cache";
import { fetchSubscription, isDataSame } from "../../utils/subscription";

export default function SettingsScreen() {
  const { subscription, setSubscription, clearSubscription } = useAppStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [url, setUrl] = useState(subscription?.url || "");
  const [loading, setLoading] = useState(false);

  // 格式化刷新时间
  const lastRefreshTime = subscription?.lastRefreshTime
    ? new Date(subscription.lastRefreshTime).toLocaleString()
    : "从未刷新";

  const handleUpdateSubscription = async () => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;
    setLoading(true);
    try {
      const newData = await fetchSubscription(trimmedUrl);
      const isSame = subscription
        ? isDataSame(subscription.courses, newData)
        : false;

      // 需求 2.1: 有数据且没有变更情况下，点击重新请求并关闭弹框
      // 实际上无论是否有变更，点击确定/刷新都要更新最后一次刷新时间
      setSubscription({
        url,
        courses: newData,
        lastRefreshTime: Date.now(),
      });
      setModalVisible(false);
      Alert.alert("提示", isSame ? "数据已是最新，链接未变" : "订阅更新成功");
    } catch (error: any) {
      Alert.alert("订阅更新失败", error.message || "未知错误");
    } finally {
      setLoading(false);
    }
  };

  const handleClearCache = async () => {
    Alert.alert("确认", "确定要清除所有缓存的音频吗？", [
      { text: "取消", style: "cancel" },
      {
        text: "确定",
        style: "destructive",
        onPress: async () => {
          await clearAudioCache();
          Alert.alert("成功", "缓存已清除");
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>数据管理</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => setModalVisible(true)}
        >
          <View style={styles.menuIcon}>
            <Globe color="#007AFF" size={20} />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>订阅管理</Text>
            <Text style={styles.menuSubtitle}>最后刷新: {lastRefreshTime}</Text>
          </View>
          <ChevronRight color="#CCC" size={20} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleClearCache}>
          <View style={styles.menuIcon}>
            <Trash2 color="#FF3B30" size={20} />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>清除缓存</Text>
            <Text style={styles.menuSubtitle}>删除所有已下载的音频文件</Text>
          </View>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>订阅管理</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入订阅 JSON 地址"
              value={url}
              onChangeText={setUrl}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.confirmButton]}
                onPress={handleUpdateSubscription}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={styles.confirmButtonText}>
                    {subscription && url === subscription.url ? "刷新" : "确定"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  section: {
    paddingTop: 24,
    backgroundColor: "#FFF",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#EEE",
  },
  sectionTitle: {
    fontSize: 13,
    color: "#999",
    marginLeft: 16,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EEE",
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    color: "#333",
  },
  menuSubtitle: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 24,
    fontFamily: 'monospace'
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  confirmButton: {
    backgroundColor: "#007AFF",
  },
  confirmButtonText: {
    color: "#FFF",
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: "#F0F0F0",
  },
  cancelButtonText: {
    color: "#666",
  },
});
