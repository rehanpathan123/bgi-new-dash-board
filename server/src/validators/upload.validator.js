import Joi from 'joi';

export const signedUploadSchema = Joi.object({
  resourceType: Joi.string().valid('image', 'video', 'audio', 'raw').default('image'),
  folder: Joi.string().max(120).optional(),
  publicId: Joi.string().max(120).optional(),
});

export const deleteAssetSchema = Joi.object({
  publicId: Joi.string().required(),
  resourceType: Joi.string().valid('image', 'video', 'audio', 'raw').default('image'),
});
