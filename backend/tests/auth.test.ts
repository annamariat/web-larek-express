import User from '../src/models/user';
import {
  api, clearDb, connectTestDb, disconnectTestDb, registerUser,
} from './helpers';

beforeAll(connectTestDb);
beforeEach(clearDb);
afterAll(disconnectTestDb);

/** Токены, выпущенные в одну секунду, совпадают, поэтому перед ротацией ждём */
const nextSecond = () => new Promise((resolve) => { setTimeout(resolve, 1100); });

describe('Регистрация и вход', () => {
  it('регистрация — 201, access-токен в ответе, refresh-токен в httpOnly-куке', async () => {
    const res = await api().post('/auth/register').send({ email: 'new@example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    const cookie = (res.headers['set-cookie'] as unknown as string[])[0];
    expect(cookie).toMatch(/^refreshToken=/);
    expect(cookie).toMatch(/HttpOnly/);
  });

  it('в ответе нет пароля и токенов', async () => {
    const res = await api().post('/auth/register').send({ email: 'safe@example.com', password: 'secret123' });
    expect(res.body.user).toEqual({ email: 'safe@example.com', name: 'Ё-мое', role: 'user' });
  });

  it('пароль хранится только в виде хеша', async () => {
    await api().post('/auth/register').send({ email: 'hash@example.com', password: 'secret123' });
    const user = await User.findOne({ email: 'hash@example.com' }).select('+password');
    expect(user?.password).not.toBe('secret123');
    expect(user?.password).toMatch(/^\$2[aby]\$/);
  });

  it('повторная регистрация с той же почтой — 409', async () => {
    const user = await registerUser();
    const res = await api().post('/auth/register').send({ email: user.email, password: 'secret123' });
    expect(res.status).toBe(409);
  });

  it('короткий пароль или кривая почта — 400', async () => {
    expect((await api().post('/auth/register').send({ email: 'a@example.com', password: '123' })).status).toBe(400);
    expect((await api().post('/auth/register').send({ email: 'not-email', password: 'secret123' })).status).toBe(400);
  });

  it('вход с верным паролем — 200', async () => {
    const user = await registerUser();
    const res = await api().post('/auth/login').send({ email: user.email, password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });

  it('неверный пароль — 401', async () => {
    const user = await registerUser();
    const res = await api().post('/auth/login').send({ email: user.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
  });

  it('GET /auth/user с токеном — текущий пользователь, без токена — 401', async () => {
    const user = await registerUser();
    const res = await api().get('/auth/user').set('Authorization', user.authorization);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
    expect((await api().get('/auth/user')).status).toBe(401);
  });
});

describe('Refresh-токен: обновление и выход', () => {
  it('ротация: новый токен работает, старый — уже нет', async () => {
    const user = await registerUser();
    await nextSecond();

    const refreshed = await api().get('/auth/token').set('Cookie', user.cookies);
    expect(refreshed.status).toBe(200);
    const newCookies = refreshed.headers['set-cookie'] as unknown as string[];

    expect((await api().get('/auth/token').set('Cookie', user.cookies)).status).toBe(401);
    expect((await api().get('/auth/token').set('Cookie', newCookies)).status).toBe(200);
  });

  it('без куки — 401', async () => {
    expect((await api().get('/auth/token')).status).toBe(401);
  });

  it('после выхода refresh-токен больше не работает', async () => {
    const user = await registerUser();
    const out = await api().get('/auth/logout').set('Cookie', user.cookies);
    expect(out.status).toBe(200);
    expect((await api().get('/auth/token').set('Cookie', user.cookies)).status).toBe(401);
  });
});
