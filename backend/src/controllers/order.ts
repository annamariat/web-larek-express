import { NextFunction, Request, Response } from 'express';
import { faker } from '@faker-js/faker';

import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

/**
 * Заказ в базе не хранится: проверяем, что все товары существуют, продаются
 * и что сумма их цен совпадает с total, и возвращаем сгенерированный id.
 */
const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items, total } = req.body as { items: string[]; total: number };

    const products = await Product.find({ _id: { $in: items } });
    const priceById = new Map(products.map((p) => [p._id.toString(), p.price]));

    let sum = 0;
    for (let i = 0; i < items.length; i += 1) {
      const id = items[i];
      if (!priceById.has(id)) {
        return next(new BadRequestError(`Товар с id ${id} не найден`));
      }
      const price = priceById.get(id);
      if (price === null || price === undefined) {
        return next(new BadRequestError(`Товар с id ${id} не продаётся`));
      }
      sum += price;
    }

    if (sum !== total) {
      return next(new BadRequestError('Неверная сумма заказа'));
    }

    return res.status(201).send({ id: faker.string.uuid(), total });
  } catch (error) {
    return next(error);
  }
};

export default createOrder;
