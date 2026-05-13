import { StatusCodes } from 'http-status-codes';

import * as aiService from '../services/ai/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analyzeText = asyncHandler(async (req, res) => {
  const result = await aiService.analyzeText(req.body.text);
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const analyzeImage = asyncHandler(async (req, res) => {
  let payload;
  if (req.file) {
    payload = { base64: req.file.buffer.toString('base64'), mimetype: req.file.mimetype };
  } else if (req.body.url) {
    payload = { url: req.body.url };
  } else {
    throw ApiError.badRequest('Provide an image file or { url }');
  }
  const result = await aiService.analyzeImage(payload);
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const transcribe = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Audio file is required');
  const result = await aiService.transcribeAudio({
    buffer: req.file.buffer,
    mimetype: req.file.mimetype,
    filename: req.file.originalname,
  });
  if (!result) throw ApiError.badRequest('No audio provider configured');
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const extractLocation = asyncHandler(async (req, res) => {
  const result = await aiService.extractLocation(req.body.text);
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const checkDuplicates = asyncHandler(async (req, res) => {
  const result = await aiService.checkDuplicates(req.body);
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const analyzeAll = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const result = await aiService.classifyComplaint({ title: '', description: text });
  return new ApiResponse(StatusCodes.OK, result).send(res);
});
