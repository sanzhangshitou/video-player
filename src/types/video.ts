export interface VideoItem {
  id: string;
  name: string;
  path: string;
  size: number;
  duration: number;
  mtime: Date;
  extension: string;
}

export interface VideoFolder {
  id: string;
  name: string;
  path: string;
  videos: VideoItem[];
  totalSize: number;
  updatedAt: Date;
}
