import {
  ALLOWED_MIME,
  UPLOAD_LIMITS,
  resourceTypeFromMime,
} from '../constants/upload.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';
import { deleteMany, signUpload, uploadBufferToCloudinary } from '../utils/uploadToCloudinary.js';

/**
 * Verify the file's real content by sniffing magic bytes — never trust the
 * client-supplied MIME alone. Falls back to the declared MIME for plain audio
 * formats that `file-type` can't always detect (e.g. some WebM/Opus variants).
 */
const sniffMime = async (buffer, declaredMime) => {
  try {
    const { fileTypeFromBuffer } = await import('file-type');
    const detected = await fileTypeFromBuffer(buffer);
    if (detected?.mime) return detected.mime;
  } catch (err) {
    logger.warn(`[upload] file-type unavailable — \`npm i file-type\`. ${err.message}`);
  }
  return declaredMime;
};

const validateFile = async (file) => {
  if (!file?.buffer) throw ApiError.badRequest('Empty file');

  const realMime = await sniffMime(file.buffer, file.mimetype);
  const resourceType = resourceTypeFromMime(realMime);

  // Mismatch between declared and detected types is a strong tampering signal.
  if (resourceTypeFromMime(file.mimetype) !== resourceType && resourceType !== 'raw') {
    throw ApiError.badRequest(
      `File content (${realMime}) does not match declared type (${file.mimetype})`,
    );
  }

  const allowed = ALLOWED_MIME[resourceType];
  if (!allowed?.includes(realMime)) {
    throw ApiError.badRequest(`Unsupported file content: ${realMime}`);
  }

  const limit = UPLOAD_LIMITS[resourceType];
  if (file.size > limit.maxBytes) {
    throw ApiError.badRequest(
      `${resourceType} exceeds size limit (${Math.round(file.size / 1024 / 1024)}MB > ${
        limit.maxBytes / 1024 / 1024
      }MB)`,
    );
  }

  return { realMime, resourceType };
};

export const uploadFiles = async ({ files = [], userId, folder = 'grievance' }) => {
  if (!files.length) return [];

  // Validate everything BEFORE we start uploading so we don't leave orphans on Cloudinary.
  const validated = await Promise.all(
    files.map(async (f) => ({ file: f, ...(await validateFile(f)) })),
  );

  const uploaded = [];
  try {
    for (const { file, realMime, resourceType } of validated) {
      const result = await uploadBufferToCloudinary(file.buffer, {
        mimetype: realMime,
        folder: `${folder}/${resourceType}/${userId ?? 'anonymous'}`,
      });
      uploaded.push({
        url: result.secure_url,
        publicId: result.public_id,
        type: resourceType,
        mimeType: realMime,
        sizeBytes: file.size,
        width: result.width,
        height: result.height,
        durationSec: result.duration,
        thumbnailUrl: resourceType === 'video' ? result.eager?.[0]?.secure_url : undefined,
        originalName: file.originalname,
      });
    }
  } catch (err) {
    // Best-effort rollback: delete anything we managed to upload.
    if (uploaded.length) {
      logger.warn(`[upload] partial failure — cleaning up ${uploaded.length} asset(s)`);
      await deleteMany(uploaded).catch(() => null);
    }
    throw err;
  }

  return uploaded;
};

export const removeAsset = async ({ publicId, resourceType = 'image' }) => {
  const result = await deleteMany([{ publicId, type: resourceType }]);
  return result[0]?.status === 'fulfilled';
};

export const createSignedUpload = ({ user, folder = 'grievance', publicId, resourceType = 'image' }) => {
  const scopedFolder = `${folder}/${resourceType}/${user._id}`;
  return signUpload({ folder: scopedFolder, publicId, resourceType });
};
