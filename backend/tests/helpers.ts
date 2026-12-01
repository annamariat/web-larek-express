import mongoose from 'mongoose';
import request from 'supertest';

import { DB_ADDRESS } from '../src/config';
import app from '../src/express-app';
import Product, { IProduct } from '../src/models/product';
import User from '../src/models/user';

export const api = () => request(app);

/* Защита: тесты очищают базу, поэтому работаем только с базой, в имени которой есть «test» */
export const connectTestDb = async () => {
  if (!DB_ADDRESS.includes('test')) {
    throw new Error(`Тесты запускаются только на тестовой базе, а не на ${DB_ADDRESS}`);
  }
  await mongoose.connect(DB_ADDRESS);
};

export const clearDb = async () => {
  await Product.deleteMany({});
  await User.deleteMany({});
};

export const disconnectTestDb = async () => {
  await clearDb();
  await mongoose.disconnect();
};

/* Картинки в тестах — несуществующие файлы, чтобы хуки удаления не задели настоящие */
export const productData = (overrides: Partial<IProduct> = {}): IProduct => ({
  title: 'Тестовый товар',
  image: { fileName: '/images/test-only.png', originalName: 'test-only.png' },
  category: 'другое',
  description: 'Описание',
  price: 100,
  ...overrides,
});

export const createProduct = (overrides: Partial<IProduct> = {}) => Product.create(productData(overrides));

let counter = 0;

/** Регистрирует пользователя и возвращает заголовок Authorization и куки с refresh-токеном */
export const registerUser = async (role: 'user' | 'admin' = 'user') => {
  counter += 1;
  const email = `user${counter}@example.com`;
  const res = await api().post('/auth/register').send({ email, password: 'secret123' });
  if (role === 'admin') await User.updateOne({ email }, { role: 'admin' });

  const token = String(res.body.accessToken).replace('Bearer ', '');
  return {
    email,
    authorization: `Bearer ${token}`,
    cookies: res.headers['set-cookie'] as unknown as string[],
  };
};
