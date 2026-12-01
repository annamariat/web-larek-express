import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';

import Product, { removeImageIfUnused } from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import NotFoundError from '../errors/not-found-error';
import { moveFromTemp } from '../utils/files';

/** Код ошибки MongoDB при нарушении уникального индекса */
const DUPLICATE_KEY_ERROR = 'E11000';

/** Переводит ошибки базы в понятные клиенту коды 400 и 409 */
const handleDbError = (error: unknown, next: NextFunction) => {
  if (error instanceof MongooseError.ValidationError) {
    return next(new BadRequestError(error.message));
  }
  if (error instanceof MongooseError.CastError) {
    return next(new BadRequestError('Передан невалидный id товара'));
  }
  if (error instanceof Error && error.message.includes(DUPLICATE_KEY_ERROR)) {
    return next(new ConflictError('Товар с таким названием уже существует'));
  }
  return next(error);
};

export const getProducts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await Product.find({});
    return res.send({ items, total: items.length });
  } catch (error) {
    return next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) throw new NotFoundError('Товар не найден');
    return res.send(product);
  } catch (error) {
    return handleDbError(error, next);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;
    /* Загруженная картинка лежит во временной папке — переносим её в постоянную */
    await moveFromTemp(image.fileName);
    const product = await Product.create({
      title, image, category, description, price,
    });
    return res.status(201).send(product);
  } catch (error) {
    return handleDbError(error, next);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const old = await Product.findById(productId);
    if (!old) throw new NotFoundError('Товар не найден');

    const { image } = req.body;
    if (image) await moveFromTemp(image.fileName);

    const product = await Product.findByIdAndUpdate(productId, req.body, {
      new: true,
      runValidators: true,
    });

    /* Картинку заменили — старый файл удаляем, если он не нужен другим товарам */
    if (image && old.image.fileName !== image.fileName) {
      await removeImageIfUnused(old.image.fileName);
    }

    return res.send(product);
  } catch (error) {
    return handleDbError(error, next);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    /* Картинку удалит хук post('findOneAndDelete') в модели */
    const product = await Product.findByIdAndDelete(req.params.productId);
    if (!product) throw new NotFoundError('Товар не найден');
    return res.send(product);
  } catch (error) {
    return handleDbError(error, next);
  }
};
