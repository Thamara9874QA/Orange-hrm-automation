import { test, expect } from '../../fixtures/index.js';

test.describe('Posts API', () => {
  test('GET /posts/1 returns a post @smoke', async ({ api }) => {
    const { body } = await api.get('/posts/1');
    expect(body).toMatchObject({ id: 1, userId: 1 });
    expect(body.title).toEqual(expect.any(String));
  });

  test('GET /posts?userId=1 filters by user @regression', async ({ api }) => {
    const { body } = await api.get('/posts', { params: { userId: 1 } });
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((post) => post.userId === 1)).toBe(true);
  });

  test('POST /posts creates a post @regression', async ({ api }) => {
    const payload = { title: 'framework', body: 'created by playwright', userId: 7 };
    const { body } = await api.post('/posts', payload);
    expect(body).toMatchObject(payload);
    expect(body.id).toEqual(expect.any(Number));
  });

  test('GET unknown post returns 404 @regression', async ({ api }) => {
    await api.get('/posts/999999', { expectedStatus: 404 });
  });
});
