import * as FileSystem from 'expo-file-system/legacy';

const CACHE_DIR = `${FileSystem.cacheDirectory || FileSystem.documentDirectory}audio-cache/`;

/**
 * 确保缓存目录存在
 */
export async function ensureDirExists() {
  const dirInfo = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  }
}

/**
 * 获取音频文件的缓存路径
 */
export function getCachePath(id: string) {
  return `${CACHE_DIR}${id}.mp3`;
}

/**
 * 获取本地缓存的文件 URI，如果未缓存则返回远程 URI
 */
export async function getAudioUri(id: string, remoteUrl: string): Promise<string> {
  await ensureDirExists();
  const localUri = getCachePath(id);
  const fileInfo = await FileSystem.getInfoAsync(localUri);

  if (fileInfo.exists) {
    return localUri;
  }

  // 触发异步下载，但不阻塞当前播放器
  downloadAudio(id, remoteUrl);
  return remoteUrl;
}

/**
 * 下载并缓存音频
 */
export async function downloadAudio(id: string, remoteUrl: string) {
  try {
    await ensureDirExists();
    const localUri = getCachePath(id);
    const fileInfo = await FileSystem.getInfoAsync(localUri);
    if (!fileInfo.exists) {
      console.log(`Downloading ${remoteUrl} to ${localUri}`);
      await FileSystem.downloadAsync(remoteUrl, localUri);
    }
  } catch (error) {
    console.error('Download failed:', error);
  }
}

/**
 * 清除所有缓存
 */
export async function clearAudioCache() {
  const dirInfo = await FileSystem.getInfoAsync(CACHE_DIR);
  if (dirInfo.exists) {
    await FileSystem.deleteAsync(CACHE_DIR, { idempotent: true });
  }
}

/**
 * 获取缓存大小 (字节)
 */
export async function getCacheSize(): Promise<number> {
  const dirInfo = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!dirInfo.exists) return 0;
  return 0; 
}
