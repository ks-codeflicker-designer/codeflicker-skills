// Video Editor Types

export interface VideoEffect {
  type: string;
  name: string;
  value: number | string;
}

export interface VideoProject {
  id: number;
  name: string;
  description?: string;
  video_url?: string;
  thumbnail_url?: string;
  duration?: number;
  settings?: any;
  created_at?: string;
  updated_at?: string;
  clips?: VideoClip[];
}

export interface VideoClip {
  id: number;
  project_id: number;
  video_url: string;
  start_time: number;
  end_time: number;
  order_index: number;
  effects?: VideoEffect[];
  created_at?: string;
}
