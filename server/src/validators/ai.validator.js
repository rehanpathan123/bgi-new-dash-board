import Joi from 'joi';

export const analyzeTextSchema = Joi.object({
  text: Joi.string().min(5).max(5000).required(),
});

export const analyzeImageUrlSchema = Joi.object({
  url: Joi.string().uri().required(),
});

export const extractLocationSchema = Joi.object({
  text: Joi.string().min(3).max(2000).required(),
});

export const duplicateCheckSchema = Joi.object({
  title: Joi.string().min(5).max(200).required(),
  description: Joi.string().min(10).max(5000).required(),
  category: Joi.string().optional(),
  location: Joi.object({
    coordinates: Joi.array().items(Joi.number()).length(2).required(),
  }).optional(),
});
