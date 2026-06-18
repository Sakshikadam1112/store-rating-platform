const request = require('supertest');
const app = require('../app');

describe('Backend health checks', () => {
  it('should return ok from /health', async () => {
    const response = await request(app).get('/health');
    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(expect.objectContaining({ success: true, status: 'ok' }));
  });
});
