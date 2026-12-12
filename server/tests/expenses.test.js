const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;
beforeAll(async () => { mongod = await MongoMemoryServer.create(); await mongoose.connect(mongod.getUri()); });
afterAll(async () => { await mongoose.disconnect(); await mongod.stop(); });
afterEach(() => Expense.deleteMany({}));

const valid = { title: 'Lunch', amount: 12.5, type: 'expense', category: 'Food' };

describe('Transactions API', () => {
  test('creates a transaction', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();
    expect(await Expense.countDocuments()).toBe(1);
  });
  test('rejects invalid payload with 400 and messages', async () => {
    const res = await request(app).post('/api/expenses').send({ title: '', amount: -5, type: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });
  test('lists and filters by type', async () => {
    await Expense.create([valid, { ...valid, title: 'Pay', type: 'income', category: 'Salary' }]);
    const res = await request(app).get('/api/expenses?type=income');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Pay');
  });
  test('updates with validation', async () => {
    const doc = await Expense.create(valid);
    const ok = await request(app).put(`/api/expenses/${doc._id}`).send({ amount: 20 });
    expect(ok.body.amount).toBe(20);
    const bad = await request(app).put(`/api/expenses/${doc._id}`).send({ amount: 0 });
    expect(bad.status).toBe(400);
  });
  test('404 for missing id, 400 for malformed id', async () => {
    expect((await request(app).delete(`/api/expenses/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    expect((await request(app).delete('/api/expenses/abc')).status).toBe(400);
  });
  test('deletes a transaction', async () => {
    const doc = await Expense.create(valid);
    expect((await request(app).delete(`/api/expenses/${doc._id}`)).status).toBe(200);
    expect(await Expense.countDocuments()).toBe(0);
  });
  test('summary computes totals', async () => {
    await Expense.create([valid, { ...valid, amount: 7.5 }, { title: 'Pay', amount: 100, type: 'income', category: 'Salary' }]);
    const { body } = await request(app).get('/api/expenses/summary');
    expect(body).toMatchObject({ income: 100, expense: 20, balance: 80 });
    expect(body.byCategory[0]).toEqual({ category: 'Food', total: 20 });
  });
});
