import { CourseData } from '../types';

/**
 * 获取订阅内容
 */
export async function fetchSubscription(url: string): Promise<CourseData> {
  try {
    const fetchUrl = url.includes('?') ? `${url}&t=${Date.now()}` : `${url}?t=${Date.now()}`;
    const response = await fetch(fetchUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP 错误! 状态码: ${response.status} ${response.statusText}`);
    }
    
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('返回内容不是有效的 JSON 格式');
    }

    if (!data || typeof data !== 'object') {
      throw new Error('订阅数据格式非法');
    }

    return data as CourseData;
  } catch (error: any) {
    console.error('Failed to fetch subscription:', error);
    if (error.message === 'Network request failed') {
      throw new Error('网络请求失败，请检查网络连接或链接地址是否正确（如果是 HTTP 链接，Android 可能已禁用明文传输）');
    }
    throw error;
  }
}

/**
 * 比较新旧数据是否一致
 */
export function isDataSame(oldData: CourseData, newData: CourseData): boolean {
  // 简化的深比较，实际生产可能需要更好的 compare 方法
  return JSON.stringify(oldData) === JSON.stringify(newData);
}
