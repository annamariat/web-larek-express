/* Заполняет базу товарами из scripts/products.json (копия .dump/product.json): npm run seed */
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

import { DB_ADDRESS } from '../src/config';
import Product, { IProduct } from '../src/models/product';

const seed = async () => {
  const file = path.join(__dirname, 'products.json');
  const products = JSON.parse(fs.readFileSync(file, 'utf8')) as IProduct[];

  await mongoose.connect(DB_ADDRESS);
  await Product.deleteMany({});
  await Product.insertMany(products);
  // eslint-disable-next-line no-console
  console.log(`Добавлено товаров: ${products.length}`);
  await mongoose.disconnect();
};

seed().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
