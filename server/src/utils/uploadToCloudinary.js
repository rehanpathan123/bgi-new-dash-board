import streamifier from 'streamifier';

import { cloudinary } from '../config/cloudinary.js';
import { resourceTypeFromMime } from '../constants/upload.js';

const IMAGE_TRANSFORM = [
  // Auto-optimal format (WebP/AVIF when supported) and quality, cap dimensions.
  { quality: 'auto:good', fetch_format: 'auto', width: 1920, height: 1920, crop: 'limit' },
];

const VIDEO_TRANSFORM = [
  { quality: 'auto', width: 1280, height: 720, crop: 'limit' },
];

const transformFor = (resourceType) => {
  if (resourceType === 'image') return IMAGE_TRANSFORM;
  if (resourceType === 'video') return VIDEO_TRANSFORM;
  return undefined;
};

export const uploadBufferToCloudinary = (buffer, { mimetype, folder = 'grievance', publicId, extra = {} } = {}) =>
  new Promise((resolve, reject) => {
    const resourceType = resourceTypeFromMime(mimetype);
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'auto',
        overwrite: false,
        unique_filename: true,
        invalidate: true,
        eager: transformFor(resourceType),
        eager_async: resourceType === 'video',
        ...extra,
      },
      (error, result) => (error ? reject(error) : resolve(result)),
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });

export const deleteFromCloudinary = (publicId, resourceType = 'image') =>
  cloudinary.uploader.destroy(publicId, { resource_type: resourceType });

export const deleteMany = async (assets = []) => {
  const results = await Promise.allSettled(
    assets.map((a) => deleteFromCloudinary(a.publicId, a.type ?? 'image')),
  );
  return results;
};

/**
 * Generate a signed upload payload so the browser can post the file directly
 * to Cloudinary without bouncing it through our server. The client posts to
 * `https://api.cloudinary.com/v1_1/<cloudName>/<resourceType>/upload` with the
 * returned signature + the same params used to compute it.
 */
export const signUpload = ({ folder, publicId, resourceType = 'image' } = {}) => {
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = { timestamp, folder };
  if (publicId) paramsToSign.public_id = publicId;
  const signature = cloudinary.utils.api_sign_request(paramsToSign, cloudinary.config().api_secret);
  return {
    cloudName: cloudinary.config().cloud_name,
    apiKey: cloudinary.config().api_key,
    timestamp,
    signature,
    folder,
    resourceType,
    publicId,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudinary.config().cloud_name}/${resourceType}/upload`,
  };
};
