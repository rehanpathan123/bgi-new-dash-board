import { StatusCodes } from 'http-status-codes';

import * as complaintService from '../services/complaint.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const result = await complaintService.createComplaint({
    user: req.user,
    payload: req.body,
    files: req.files ?? [],
    io,
    req,
  });
  return new ApiResponse(StatusCodes.CREATED, result, 'Complaint submitted').send(res);
});

export const list = asyncHandler(async (req, res) => {
  const result = await complaintService.listComplaints({ filter: req.query, user: req.user });
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const search = asyncHandler(async (req, res) => {
  const result = await complaintService.searchComplaints({
    q: req.query.q,
    limit: req.query.limit,
    user: req.user,
  });
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const getOne = asyncHandler(async (req, res) => {
  const complaint = await complaintService.getComplaintById(req.params.id, req.user);
  return new ApiResponse(StatusCodes.OK, complaint).send(res);
});

export const update = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updateComplaint({
    id: req.params.id,
    user: req.user,
    payload: req.body,
    req,
  });
  return new ApiResponse(StatusCodes.OK, complaint, 'Complaint updated').send(res);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const complaint = await complaintService.updateComplaintStatus({
    id: req.params.id,
    status: req.body.status,
    note: req.body.note,
    user: req.user,
    io,
    req,
  });
  return new ApiResponse(StatusCodes.OK, complaint, 'Status updated').send(res);
});

export const assign = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const complaint = await complaintService.assignComplaint({
    id: req.params.id,
    departmentId: req.body.department,
    assignedTo: req.body.assignedTo,
    note: req.body.note,
    user: req.user,
    io,
    req,
  });
  return new ApiResponse(StatusCodes.OK, complaint, 'Complaint assigned').send(res);
});

export const escalate = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const complaint = await complaintService.escalateComplaint({
    id: req.params.id,
    note: req.body.note,
    toDepartment: req.body.toDepartment,
    user: req.user,
    io,
    req,
  });
  return new ApiResponse(StatusCodes.OK, complaint, 'Complaint escalated').send(res);
});

export const duplicates = asyncHandler(async (req, res) => {
  const complaint = await complaintService.getComplaintById(req.params.id, req.user);
  const dups = await complaintService.findDuplicatesFor(complaint);
  return new ApiResponse(StatusCodes.OK, dups).send(res);
});

export const timeline = asyncHandler(async (req, res) => {
  const result = await complaintService.getComplaintTimeline(req.params.id);
  return new ApiResponse(StatusCodes.OK, result).send(res);
});

export const remove = asyncHandler(async (req, res) => {
  const result = await complaintService.deleteComplaint({
    id: req.params.id,
    user: req.user,
    req,
  });
  return new ApiResponse(StatusCodes.OK, result, 'Complaint deleted').send(res);
});
