import { StatusCodes } from 'http-status-codes';

import * as uploadService from '../services/upload.service.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadMedia = asyncHandler(async (req, res) => {
  const files = req.files ?? [];
  if (!files.length) throw ApiError.badRequest('No files attached');
  const uploaded = await uploadService.uploadFiles({
    files,
    userId: req.user._id,
  });
  return new ApiResponse(StatusCodes.CREATED, uploaded, 'Files uploaded').send(res);
});

export const getSignature = asyncHandler(async (req, res) => {
  const sig = uploadService.createSignedUpload({
    user: req.user,
    folder: req.body.folder,
    publicId: req.body.publicId,
    resourceType: req.body.resourceType,
  });
  return new ApiResponse(StatusCodes.OK, sig).send(res);
});

export const deleteAsset = asyncHandler(async (req, res) => {
  const ok = await uploadService.removeAsset({
    publicId: req.body.publicId,
    resourceType: req.body.resourceType,
  });
  return new ApiResponse(StatusCodes.OK, { deleted: ok }).send(res);
});
