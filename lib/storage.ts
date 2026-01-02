interface VideoUpload {
  id: string;
  title: string;
  description: string;
  videoId?: string;
  status: 'pending' | 'generating' | 'uploading' | 'completed' | 'failed';
  timestamp: string;
  error?: string;
}

// In-memory storage for demo (replace with database in production)
let uploads: VideoUpload[] = [];

export function saveUpload(upload: VideoUpload) {
  const existingIndex = uploads.findIndex(u => u.id === upload.id);
  if (existingIndex >= 0) {
    uploads[existingIndex] = upload;
  } else {
    uploads.push(upload);
  }

  // Keep only last 50 uploads
  if (uploads.length > 50) {
    uploads = uploads.slice(-50);
  }
}

export function getUploads(): VideoUpload[] {
  return uploads.sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export function getUploadById(id: string): VideoUpload | undefined {
  return uploads.find(u => u.id === id);
}

export function updateUploadStatus(
  id: string,
  status: VideoUpload['status'],
  data?: Partial<VideoUpload>
) {
  const upload = uploads.find(u => u.id === id);
  if (upload) {
    upload.status = status;
    if (data) {
      Object.assign(upload, data);
    }
  }
}
