import { celebrate, Joi, Segments } from 'celebrate';

/* Валидация запросов до того, как они попадут в контроллеры */

const imageSchema = Joi.object({
  fileName: Joi.string().required(),
  originalName: Joi.string().required(),
});

export const validateProductBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().required().min(2).max(30),
    image: imageSchema.required(),
    category: Joi.string().required(),
    description: Joi.string().allow(''),
    price: Joi.number().min(0).allow(null),
  }),
});

export const validateOrderBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    total: Joi.number().min(0).required(),
    items: Joi.array().items(Joi.string().hex().length(24)).min(1).required(),
  }),
});
