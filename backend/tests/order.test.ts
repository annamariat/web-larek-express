import {
  api, clearDb, connectTestDb, createProduct, disconnectTestDb,
} from './helpers';

beforeAll(connectTestDb);
beforeEach(clearDb);
afterAll(disconnectTestDb);

const orderData = (items: string[], total: number) => ({
  payment: 'card',
  email: 'buyer@example.com',
  phone: '+79990000000',
  address: 'Чита, ул. Ленина, 1',
  total,
  items,
});

describe('POST /order — оформление заказа', () => {
  it('сумма совпадает с ценами — 201 и id заказа', async () => {
    const a = await createProduct({ title: 'Товар А', price: 100 });
    const b = await createProduct({ title: 'Товар Б', price: 250 });

    const res = await api().post('/order').send(orderData([a.id, b.id], 350));

    expect(res.status).toBe(201);
    expect(res.body.total).toBe(350);
    expect(res.body.id).toEqual(expect.any(String));
  });

  it('цене от клиента не доверяем: неверная сумма — 400', async () => {
    const a = await createProduct({ price: 100 });
    const res = await api().post('/order').send(orderData([a.id], 1));
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Неверная сумма заказа');
  });

  it('товар не продаётся (price: null) — 400', async () => {
    const a = await createProduct({ price: null });
    const res = await api().post('/order').send(orderData([a.id], 0));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/не продаётся/);
  });

  it('несуществующий товар — 400', async () => {
    const res = await api().post('/order').send(orderData(['000000000000000000000000'], 100));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/не найден/);
  });

  it('пустая корзина или нет почты — 400', async () => {
    expect((await api().post('/order').send(orderData([], 0))).status).toBe(400);
    const { email: _email, ...withoutEmail } = orderData(['000000000000000000000000'], 100);
    expect((await api().post('/order').send(withoutEmail)).status).toBe(400);
  });
});
