import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app';
import { todoService } from '../../src/services/todoService';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/lib/prisma';

// Mock dependencies
vi.mock('../../src/services/todoService');
vi.mock('jsonwebtoken');
vi.mock('../../src/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

describe('Todo Routes', () => {
  const mockUserId = 1;
  const mockUser = { id: mockUserId, name: 'Test User', email: 'test@example.com' };
  const mockTodo = { id: 101, title: 'Test Todo', userId: mockUserId };
  const token = 'test-token';

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('Auth Middleware', () => {
    it('should return 401 if no token is provided', async () => {
      const res = await request(app).get('/todos');
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('No token provided');
    });

    it('should return 401 for a malformed token (not Bearer)', async () => {
      const res = await request(app)
        .get('/todos')
        .set('Authorization', `Basic ${token}`);
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Token malformatted');
    });

    it('should return 401 for a token with incorrect parts', async () => {
      const res = await request(app)
        .get('/todos')
        .set('Authorization', `Bearer${token}`);
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Token error');
    });

    it('should return 401 if jwt verification fails', async () => {
      vi.mocked(jwt.verify).mockImplementation(() => {
        throw new Error('Invalid token');
      });
      const res = await request(app)
        .get('/todos')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Token invalid');
    });

     it('should return 401 if user from token is not found', async () => {
      vi.mocked(jwt.verify).mockReturnValue({ id: 999 } as any);
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
       const res = await request(app)
        .get('/todos')
        .set('Authorization', `Bearer ${token}`);
       expect(res.status).toBe(401);
      expect(res.body.error).toBe('User not found');
    });
  });

  // --- Existing tests with valid auth ---
  describe('with valid authentication', () => {
    beforeEach(() => {
      // Mock the auth middleware's dependencies to simulate a valid user
      vi.mocked(jwt.verify).mockReturnValue({ id: mockUserId } as any);
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser as any);
    });

    describe('POST /todos', () => {
      it('should create a new todo and return 201', async () => {
        const todoData = { title: 'New Todo', description: 'A new task' };
        vi.mocked(todoService.create).mockResolvedValue({ ...mockTodo, ...todoData });

        const res = await request(app)
          .post('/todos')
          .set('Authorization', `Bearer ${token}`)
          .send(todoData);

        expect(res.status).toBe(201);
        expect(res.body.title).toBe(todoData.title);
        expect(todoService.create).toHaveBeenCalledWith({
          ...todoData,
          userId: mockUserId,
        });
      });

       it('should return 400 if creation fails', async () => {
        vi.mocked(todoService.create).mockRejectedValue(new Error('Creation failed'));
        const todoData = { title: 'New Todo' };
         const res = await request(app)
          .post('/todos')
          .set('Authorization', `Bearer ${token}`)
          .send(todoData);
         expect(res.status).toBe(400);
        expect(res.body.error).toBe('Creation failed');
      });
    });

    describe('GET /todos', () => {
      it('should return a list of todos for the user', async () => {
        vi.mocked(todoService.findAllByUser).mockResolvedValue([mockTodo] as any);

        const res = await request(app)
          .get('/todos')
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual([mockTodo]);
        expect(todoService.findAllByUser).toHaveBeenCalledWith(mockUserId);
      });

       it('should return 400 if find all fails', async () => {
        vi.mocked(todoService.findAllByUser).mockRejectedValue(new Error('Find failed'));
         const res = await request(app)
          .get('/todos')
          .set('Authorization', `Bearer ${token}`);
         expect(res.status).toBe(400);
        expect(res.body.error).toBe('Find failed');
      });
    });

    describe('GET /todos/:id', () => {
      it('should return a single todo', async () => {
        vi.mocked(todoService.findById).mockResolvedValue(mockTodo as any);

        const res = await request(app)
          .get(`/todos/${mockTodo.id}`)
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual(mockTodo);
        expect(todoService.findById).toHaveBeenCalledWith(mockTodo.id, mockUserId);
      });

      it('should return 404 if todo not found', async () => {
        vi.mocked(todoService.findById).mockRejectedValue(new Error('Not found'));

        const res = await request(app)
          .get('/todos/999')
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(404);
      });
    });

    describe('PUT /todos/:id', () => {
      it('should update a todo and return it', async () => {
        const updateData = { title: 'Updated Todo' };
        const updatedTodo = { ...mockTodo, ...updateData };
        vi.mocked(todoService.update).mockResolvedValue(updatedTodo as any);

        const res = await request(app)
          .put(`/todos/${mockTodo.id}`)
          .set('Authorization', `Bearer ${token}`)
          .send(updateData);

        expect(res.status).toBe(200);
        expect(res.body).toEqual(updatedTodo);
        expect(todoService.update).toHaveBeenCalledWith(
          mockTodo.id,
          updateData,
          mockUserId
        );
      });

       it('should return 400 if update fails', async () => {
        vi.mocked(todoService.update).mockRejectedValue(new Error('Update failed'));
        const updateData = { title: 'Updated Todo' };
         const res = await request(app)
          .put(`/todos/${mockTodo.id}`)
          .set('Authorization', `Bearer ${token}`)
          .send(updateData);
         expect(res.status).toBe(400);
        expect(res.body.error).toBe('Update failed');
      });
    });

    describe('DELETE /todos/:id', () => {
      it('should delete a todo and return 204', async () => {
        vi.mocked(todoService.delete).mockResolvedValue(undefined);

        const res = await request(app)
          .delete(`/todos/${mockTodo.id}`)
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(204);
        expect(todoService.delete).toHaveBeenCalledWith(mockTodo.id, mockUserId);
      });

       it('should return 404 if delete fails', async () => {
        vi.mocked(todoService.delete).mockRejectedValue(new Error('Not found'));
         const res = await request(app)
          .delete(`/todos/${mockTodo.id}`)
          .set('Authorization', `Bearer ${token}`);
         expect(res.status).toBe(404);
      });
    });
  });
});