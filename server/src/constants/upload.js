const MB = 1024 * 1024;

export const UPLOAD_LIMITS = Object.freeze({
  image: { maxBytes: 10 * MB, maxFiles: 10 },
  audio: { maxBytes: 25 * MB, maxFiles: 5 },
  video: { maxBytes: 100 * MB, maxFiles: 3 },
  raw: { maxBytes: 10 * MB, maxFiles: 5 },
});

export const ALLOWED_MIME = Object.freeze({
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp4'],
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
});

export const ALL_ALLOWED_MIME = [...ALLOWED_MIME.image, ...ALLOWED_MIME.audio, ...ALLOWED_MIME.video];

export const resourceTypeFromMime = (mime = '') => {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  return 'raw';
};

export const ABSOLUTE_MAX_BYTES = Math.max(
  ...Object.values(UPLOAD_LIMITS).map((l) => l.maxBytes),
);
