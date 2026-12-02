import rateLimit from 'express-rate-limit';

const TOO_MANY = { message: 'Слишком много попыток, попробуйте через 15 минут' };

/**
 * Вход: не больше 5 неудачных попыток за 15 минут с одного IP — защита от подбора пароля.
 * Успешные входы не считаются, чтобы не мешать честному пользователю.
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7', // заголовок RateLimit: сколько попыток осталось
  legacyHeaders: false,
  message: TOO_MANY,
});

/** Регистрация: не больше 20 аккаунтов в час с одного IP — защита от массовой регистрации */
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: TOO_MANY,
});
