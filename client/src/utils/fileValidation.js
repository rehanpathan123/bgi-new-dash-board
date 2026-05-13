const MB = 1024 * 1024;

export const UPLOAD_LIMITS = Object.freeze({
  image: { maxBytes: 10 * MB, mime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'] },
  audio: { maxBytes: 25 * MB, mime: ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp4'] },
  video: { maxBytes: 100 * MB, mime: ['video/mp4', 'video/webm', 'video/quicktime'] },
});

export const ACCEPT_ALL = [
  ...UPLOAD_LIMITS.image.mime,
  ...UPLOAD_LIMITS.audio.mime,
  ...UPLOAD_LIMITS.video.mime,
].join(',');

export const resourceTypeOf = (file) => {
  if (!file) return null;
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('audio/')) return 'audio';
  if (file.type.startsWith('video/')) return 'video';
  return null;
};

export const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / MB).toFixed(1)} MB`;
};

export const validateFile = (file) => {
  const kind = resourceTypeOf(file);
  if (!kind) return `Unsupported type: ${file.type || 'unknown'}`;
  const limit = UPLOAD_LIMITS[kind];
  if (!limit.mime.includes(file.type)) return `Unsupported ${kind} format`;
  if (file.size > limit.maxBytes) {
    return `${kind} too large (${formatBytes(file.size)}). Max ${formatBytes(limit.maxBytes)}`;
  }
  return null;
};

export const validateBatch = (files, { max = 5 } = {}) => {
  if (files.length > max) return `Too many files (max ${max})`;
  for (const f of files) {
    const err = validateFile(f);
    if (err) return err;
  }
  return null;
};
