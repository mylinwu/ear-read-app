/**
 * 课程资源（单个课时）的类型定义
 */
export type CourseResource = {
  /** 资源唯一ID */
  id: string;
  /** 资源/课时标题 */
  title: string;
  /** 音频文件路径 */
  audio_file?: string;
  /** 内容文件路径,是一个Markdown文件地址 */
  content_file?: string;
};

/**
 * 课程的类型定义
 */
export type Course = {
  /** 课程唯一ID */
  id: string;
  /** 课程总标题 */
  title: string;
  /** 课程下的资源/课时列表 */
  resources: CourseResource[];
};

/**
 * 课程数据列表的类型定义
 */
export type CourseData = Course[];

/**
 * 订阅信息
 */
export type Subscription = {
  url: string;
  lastRefreshTime?: number;
  courses: CourseData;
};

/**
 * 播放列表项
 */
export type PlaylistItem = CourseResource & {
  courseId: string;
  courseTitle: string;
};

/**
 * 学习进度
 */
export type CourseProgress = {
  lastPlayedResourceId?: string;
  learnedResourceIds: string[]; // 已学过的资源 ID
  playbackPositions: Record<string, number>; // 资源 ID -> 播放时间(s)
};
