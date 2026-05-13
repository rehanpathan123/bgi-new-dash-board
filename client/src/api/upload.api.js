import axios from 'axios';

import { api } from './axios.js';

export const uploadApi = {
  /**
   * Standard server-relay upload. Suitable for small/medium files. The browser
   * uploads to our backend, which validates (magic bytes, size, type) and pipes
   * to Cloudinary. Progress reflects only the browser→server hop.
   */
  uploadMedia: (files, { onProgress, signal } = {}) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    return api.post('/uploads/media', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      signal,
      onUploadProgress: (e) => {
        if (!onProgress || !e.total) return;
        onProgress(Math.round((e.loaded * 100) / e.total));
      },
    });
  },

  /**
   * Get a Cloudinary signature so the browser can upload the file *directly*
   * to Cloudinary. Use for large videos / when you want true edge upload speed.
   */
  getSignature: ({ resourceType = 'image', folder, publicId } = {}) =>
    api.post('/uploads/signature', { resourceType, folder, publicId }),

  /**
   * Direct browser → Cloudinary upload using a signed payload. Returns the
   * Cloudinary response (secure_url, public_id, ...).
   */
  uploadDirect: async (file, signed, { onProgress, signal } = {}) => {
    const form = new FormData();
    form.append('file', file);
    form.append('api_key', signed.apiKey);
    form.append('timestamp', signed.timestamp);
    form.append('signature', signed.signature);
    form.append('folder', signed.folder);
    if (signed.publicId) form.append('public_id', signed.publicId);

    const res = await axios.post(signed.uploadUrl, form, {
      signal,
      onUploadProgress: (e) => {
        if (!onProgress || !e.total) return;
        onProgress(Math.round((e.loaded * 100) / e.total));
      },
    });
    return res.data;
  },

  deleteAsset: ({ publicId, resourceType = 'image' }) =>
    api.delete('/uploads/asset', { data: { publicId, resourceType } }),
};
