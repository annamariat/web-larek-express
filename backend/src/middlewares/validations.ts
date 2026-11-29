import { celebrate, Joi, Segments } from 'celebrate';

/* Валидация запросов до того, как они попадут в контроллеры */

const imageSchema = Joi.object({
  fileName: Joi.string().required(),
  originalName: Joi.string().required(),
});

const objectId = Joi.string().hex().length(24);

export const validateProductBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().required().min(2).max(30),
    image: imageSchema.required(),
    category: Joi.string().required(),
    description: Joi.string().allow(''),
    price: Joi.number().min(0).allow(null),
  }),
});

/* PATCH: те же поля, но все необязательные */
export const validateProductUpdate = celebrate({
  [Segments.PARAMS]: Joi.object().keys({
    productId: objectId.required(),
  }),
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().min(2).max(30),
    image: imageSchema,
    category: Joi.string(),
    description: Joi.string().allow(''),
    price: Joi.number().min(0).allow(null),
  }),
});

export const validateProductId = celebrate({
  [Segments.PARAMS]: Joi.object().keys({
    productId: objectId.required(),
  }),
});

export const validateOrderBody = celebrate({
  [Segments.BODY]: Joi.object().keys({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    total: Joi.number().min(0).required(),
    items: Joi.array().items(objectId).min(1).required(),
  }),
});

export const validateRegister = celebrate({
  [Segments.BODY]: Joi.object().keys({
    name: Joi.string().min(2).max(30),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
});

export const validateLogin = celebrate({
  [Segments.BODY]: Joi.object().keys({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
});
