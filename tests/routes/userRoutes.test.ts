import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app';
import { userService } from '../../src/services/userService';

// Mock the service layer to isolate the controller and routes for testing
vi.mock('../../src/services/userService');

describe('User Routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('POST /users/register', () => {
    it('should return 201 and the created user on successful registration', async () => {
      const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' };
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      vi.mocked(userService.register).mockResolvedValue(mockUser as any);

      const res = await request(app).post('/users/register').send(userData);

      expect(res.status).toBe(201);
      expect(res.body).toEqual(mockUser);
      expect(userService.register).toHaveBeenCalledWith(userData);
    });

    it('should return 400 if registration fails', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      vi.mocked(userService.register).mockRejectedValue(
        new Error('User already exists')
      );

      const res = await request(app).post('/users/register').send(userData);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'User already exists' });
    });
  });

  describe('POST /users/login', () => {
    it('should return 200 and a token on successful login', async () => {
      const loginData = { email: 'test@example.com', password: 'password123' };
      const loginResult = {
        user: { id: 1, name: 'Test User', email: 'test@example.com' },
        token: 'test-token',
      };
      vi.mocked(userService.login).mockResolvedValue(loginResult as any);

      const res = await request(app).post('/users/login').send(loginData);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(loginResult);
      expect(userService.login).toHaveBeenCalledWith(
        loginData.email,
        loginData.password
      );
    });

    it('should return 401 if login fails', async () => {
      const loginData = { email: 'test@example.com', password: 'wrongpassword' };
      vi.mocked(userService.login).mockRejectedValue(
        new Error('Invalid credentials')
      );

      const res = await request(app).post('/users/login').send(loginData);

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: 'Invalid credentials' });
    });
  });
});
