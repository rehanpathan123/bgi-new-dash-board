import * as complaintService from '../services/complaint.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const stats = asyncHandler(async (_req, res) => {
  const data = await complaintService.getDashboardStats();
  return new ApiResponse(200, data).send(res);
});

export const heatmap = asyncHandler(async (_req, res) => {
  const points = await complaintService.getHeatmapPoints();
  return new ApiResponse(200, points).send(res);
});

export const analytics = asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;
  const data = await complaintService.getAnalyticsData(period);
  return new ApiResponse(200, data).send(res);
});

export const exportReport = asyncHandler(async (req, res) => {
  const { format = 'csv' } = req.query;
  const { buffer, mimeType, fileName } = await complaintService.generateReport(format);
  
  res.setHeader('Content-Type', mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  return res.status(200).send(buffer);
});
