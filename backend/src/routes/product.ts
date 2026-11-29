import { Router } from 'express';

import {
  createProduct, deleteProduct, getProductById, getProducts, updateProduct,
} from '../controllers/products';
import auth from '../middlewares/auth';
import {
  validateProductBody, validateProductId, validateProductUpdate,
} from '../middlewares/validations';

const productRouter = Router();

/* Смотреть товары может любой, а создавать, менять и удалять — только авторизованный */
productRouter.get('/', getProducts);
productRouter.get('/:productId', validateProductId, getProductById);
productRouter.post('/', auth, validateProductBody, createProduct);
productRouter.patch('/:productId', auth, validateProductUpdate, updateProduct);
productRouter.delete('/:productId', auth, validateProductId, deleteProduct);

export default productRouter;
