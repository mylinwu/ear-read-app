/**
 * 根据规则拼接资源链接
 * URL = rssBaseUrl + / + Course.title + / + CourseResource.audio_file (或 content_file)
 */
export function getResourceUrl(baseUrl: string, courseTitle: string, filename: string): string {
  // 移除 baseUrl 末尾的斜杠
  const base = baseUrl.replace(/\/+$/, '');
  // 对标题和文件名进行处理，确保路径正确
  // 注意：这里可能需要对特殊字符进行 encodeURIComponent，但根据需求，直接拼接
  return `${base}/${courseTitle}/${filename}`;
}

export function getBaseUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    // 获取协议 + 域名 + 路径（不含文件名部分）
    const parts = url.split('/');
    parts.pop(); // 弹出最后的文件名部分（例如 rss.json）
    return parts.join('/');
  } catch (e) {
    return '';
  }
}
