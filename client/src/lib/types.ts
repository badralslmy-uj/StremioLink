export interface StreamData {
  title: string;
  url: string;
  quality: string;
  size: string;
  addon: string;
}

export interface SubtitleData {
  language: string;
  label: string;
  url: string;
}

export interface ActiveTask {
  id: string;
  episodeId: string;
  type: "streams" | "subtitles";
  startTime: string;
  status: "processing" | "completed" | "error";
}

export interface SystemStats {
  totalRequests: number;
  avgResponseTime: number;
  activeRequests: number;
  uptime: string;
  cpu: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
}
