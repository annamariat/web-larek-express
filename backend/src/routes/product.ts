import { Router } from 'express';

import {
  createProduct, deleteProduct, getProductById, getProducts, updateProduct,
} from '../controllers/products';
import admin from '../middlewares/admin';
import auth from '../middlewares/auth';
import {
  validateProductBody, validateProductId, validateProductUpdate,
} from '../middlewares/validations';

const productRouter = Router();

/* Смотреть товары может любой, а создавать, менять и удалять — только администратор */
productRouter.get('/', getProducts);
productRouter.get('/:productId', validateProductId, getProductById);
productRouter.post('/', auth, admin, validateProductBody, createProduct);
productRouter.patch('/:productId', auth, admin, validateProductUpdate, updateProduct);
productRouter.delete('/:productId', auth, admin, validateProductId, deleteProduct);

export default productRouter;
