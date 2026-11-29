import {
  NextFunction, Request, Response, Router,
} from 'express';

import productRouter from './product';
import orderRouter from './order';
import authRouter from './auth';
import uploadRouter from './upload';
import NotFoundError from '../errors/not-found-error';

const router = Router();

router.use('/product', productRouter);
router.use('/order', orderRouter);
router.use('/auth', authRouter);
router.use('/upload', uploadRouter);

/* Любой другой адрес — 404 */
router.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError('Маршрут не найден'));
});

export default router;
