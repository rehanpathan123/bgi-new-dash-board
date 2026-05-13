import { useCallback, useMemo, useRef, useState } from 'react';

import { uploadApi } from '../api/upload.api.js';
import { resourceTypeOf, validateBatch, validateFile } from '../utils/fileValidation.js';

const makeId = () =>
  (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);

const initialItem = (file) => ({
  id: makeId(),
  file,
  preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
  resourceType: resourceTypeOf(file),
  status: 'idle', // idle | uploading | uploaded | error | cancelled
  progress: 0,
  error: null,
  result: null,
});

/**
 * Centralised upload state. Supports server-relay AND direct-to-Cloudinary modes,
 * per-file progress, cancellation, and validation.
 */
export const useFileUpload = ({ mode = 'relay', max = 5 } = {}) => {
  const [items, setItems] = useState([]);
  const controllers = useRef(new Map());

  const update = (id, patch) =>
    setItems((arr) => arr.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const addFiles = useCallback(
    (incoming) => {
      const arr = Array.from(incoming).filter(Boolean);
      if (!arr.length) return null;
      const batchErr = validateBatch([...items.map((i) => i.file), ...arr], { max });
      if (batchErr) return batchErr;
      for (const f of arr) {
        const err = validateFile(f);
        if (err) return err;
      }
      setItems((prev) => [...prev, ...arr.map(initialItem)]);
      return null;
    },
    [items, max],
  );

  const removeFile = useCallback((id) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    setItems((arr) => {
      const found = arr.find((i) => i.id === id);
      if (found?.preview) URL.revokeObjectURL(found.preview);
      return arr.filter((i) => i.id !== id);
    });
  }, []);

  const reset = useCallback(() => {
    controllers.current.forEach((c) => c.abort());
    controllers.current.clear();
    items.forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
    setItems([]);
  }, [items]);

  const uploadOne = useCallback(
    async (item) => {
      const controller = new AbortController();
      controllers.current.set(item.id, controller);
      update(item.id, { status: 'uploading', progress: 0, error: null });
      const onProgress = (p) => update(item.id, { progress: p });

      try {
        if (mode === 'direct') {
          const { data: signed } = await uploadApi.getSignature({ resourceType: item.resourceType });
          const result = await uploadApi.uploadDirect(item.file, signed, {
            onProgress,
            signal: controller.signal,
          });
          update(item.id, {
            status: 'uploaded',
            progress: 100,
            result: { url: result.secure_url, publicId: result.public_id, type: item.resourceType },
          });
          return { url: result.secure_url, publicId: result.public_id, type: item.resourceType };
        }

        const { data } = await uploadApi.uploadMedia([item.file], { onProgress, signal: controller.signal });
        const uploaded = data[0];
        update(item.id, { status: 'uploaded', progress: 100, result: uploaded });
        return uploaded;
      } catch (err) {
        if (controller.signal.aborted) {
          update(item.id, { status: 'cancelled', error: 'Cancelled' });
          return null;
        }
        update(item.id, { status: 'error', error: err.message ?? 'Upload failed' });
        throw err;
      } finally {
        controllers.current.delete(item.id);
      }
    },
    [mode],
  );

  const uploadAll = useCallback(async () => {
    const pending = items.filter((i) => i.status === 'idle' || i.status === 'error');
    const results = await Promise.allSettled(pending.map(uploadOne));
    return results
      .filter((r) => r.status === 'fulfilled' && r.value)
      .map((r) => r.value);
  }, [items, uploadOne]);

  const cancelAll = useCallback(() => {
    controllers.current.forEach((c) => c.abort());
    controllers.current.clear();
  }, []);

  const stats = useMemo(
    () => ({
      total: items.length,
      uploading: items.filter((i) => i.status === 'uploading').length,
      uploaded: items.filter((i) => i.status === 'uploaded').length,
      errored: items.filter((i) => i.status === 'error').length,
    }),
    [items],
  );

  return { items, addFiles, removeFile, uploadAll, cancelAll, reset, stats };
};
