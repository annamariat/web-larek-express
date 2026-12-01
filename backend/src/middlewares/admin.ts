import { NextFunction, Request, Response } from 'express';

import ForbiddenError from '../errors/forbidden-error';
import UnauthorizedError from '../errors/unauthorized-error';
import User from '../models/user';

/**
 * Пропускает дальше только администратора. Ставится после auth:
 * auth узнаёт, КТО пришёл (_id из токена), а admin проверяет, МОЖНО ли ему.
 * Роль читаем из базы, а не из токена: если роль снимут, доступ пропадёт сразу.
 */
const admin = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(res.locals.user._id).select('role');
    if (!user) {
      return next(new UnauthorizedError('Пользователь не найден'));
    }
    if (user.role !== 'admin') {
      return next(new ForbiddenError());
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

export default admin;
