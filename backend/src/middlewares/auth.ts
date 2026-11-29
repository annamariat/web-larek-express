import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

import { AUTH_ACCESS_TOKEN_SECRET } from '../config';
import UnauthorizedError from '../errors/unauthorized-error';

/**
 * Проверяет access-токен из заголовка Authorization: Bearer <токен>.
 * Если всё хорошо, кладёт { _id } пользователя в res.locals.user.
 */
const auth = (req: Request, res: Response, next: NextFunction) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new UnauthorizedError());
  }

  const token = authorization.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, AUTH_ACCESS_TOKEN_SECRET) as JwtPayload & { _id: string };
    res.locals.user = { _id: payload._id };
    return next();
  } catch (_error) {
    return next(new UnauthorizedError('Токен недействителен или истёк'));
  }
};

export default auth;
