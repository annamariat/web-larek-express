import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';

import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';

/** Код ошибки MongoDB при нарушении уникального индекса */
const DUPLICATE_KEY_ERROR = 'E11000';

export const getProducts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await Product.find({});
    return res.send({ items, total: items.length });
  } catch (error) {
    return next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;
    const product = await Product.create({
      title, image, category, description, price,
    });
    return res.status(201).send(product);
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(error.message));
    }
    if (error instanceof Error && error.message.includes(DUPLICATE_KEY_ERROR)) {
      return next(new ConflictError('Товар с таким названием уже существует'));
    }
    return next(error);
  }
};
