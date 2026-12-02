import {
  api, clearDb, connectTestDb, disconnectTestDb, registerUser,
} from './helpers';

/* Счётчики лимита живут в памяти и не сбрасываются между тестами этого файла,
   поэтому тесты идут по порядку и учитывают попытки предыдущих */
beforeAll(async () => {
  await connectTestDb();
  await clearDb();
});
afterAll(disconnectTestDb);

describe('Заголовки безопасности (helmet)', () => {
  it('ответ API содержит защитные заголовки и не выдаёт Express', async () => {
    const res = await api().get('/product');

    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('Лимит попыток входа', () => {
  it('после 5 неверных паролей сервер отвечает 429, даже на верный пароль', async () => {
    const user = await registerUser();

    for (let i = 0; i < 5; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      const res = await api().post('/auth/login').send({ email: user.email, password: 'wrong-pass' });
      expect(res.status).toBe(401);
    }

    const blocked = await api().post('/auth/login').send({ email: user.email, password: 'secret123' });
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/Слишком много попыток/);
  });
});

describe('Лимит регистраций', () => {
  it('21-я регистрация за час с одного адреса получает 429', async () => {
    /* одна регистрация уже была в тесте выше */
    for (let i = 0; i < 19; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await registerUser();
    }

    const res = await api().post('/auth/register').send({ email: 'one-more@example.com', password: 'secret123' });
    expect(res.status).toBe(429);
  });
});
