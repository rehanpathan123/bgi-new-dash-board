import { StatusCodes } from 'http-status-codes';

import * as notificationService from '../services/notification.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const data = await notificationService.listNotifications({
    user: req.user,
    page: req.query.page,
    limit: req.query.limit,
    unreadOnly: req.query.unreadOnly,
  });
  return new ApiResponse(StatusCodes.OK, data).send(res);
});

export const unreadCount = asyncHandler(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user._id);
  return new ApiResponse(StatusCodes.OK, { count }).send(res);
});

export const markRead = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const result = await notificationService.markRead({ id: req.params.id, user: req.user, io });
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const markAllRead = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const result = await notificationService.markAllRead({ user: req.user, io });
  return new ApiResponse(StatusCodes.OK, result, 'All notifications marked read').send(res);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await notificationService.removeNotification({ id: req.params.id, user: req.user });
  return new ApiResponse(StatusCodes.OK, result, 'Notification removed').send(res);
});
