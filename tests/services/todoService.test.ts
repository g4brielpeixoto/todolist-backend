import { describe, it, expect, vi, beforeEach } from 'vitest';
import { todoService } from '../../src/services/todoService';
import { todoRepository } from '../../src/repositories/todoRepository';

// Mock the repository
vi.mock('../../src/repositories/todoRepository');

describe('TodoService', () => {
  const mockUser1Id = 1;
  const mockUser2Id = 2;

  const mockTodo = {
    id: 101,
    title: 'Test Todo',
    description: 'A todo for testing',
    completed: false,
    userId: mockUser1Id,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('create', () => {
    it('should call the repository to create a todo', async () => {
      const todoData = {
        title: 'New Todo',
        userId: mockUser1Id,
      };
      vi.mocked(todoRepository.create).mockResolvedValue({
        ...mockTodo,
        ...todoData,
      });

      const result = await todoService.create(todoData);

      expect(todoRepository.create).toHaveBeenCalledWith(todoData);
      expect(result.title).toBe(todoData.title);
    });
  });

  describe('findAllByUser', () => {
    it('should call the repository to find all todos for a user', async () => {
      vi.mocked(todoRepository.findAllByUser).mockResolvedValue([mockTodo]);

      const result = await todoService.findAllByUser(mockUser1Id);

      expect(todoRepository.findAllByUser).toHaveBeenCalledWith(mockUser1Id);
      expect(result).toEqual([mockTodo]);
    });
  });

  describe('findById', () => {
    it('should throw an error if the todo is not found', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(null);

      await expect(todoService.findById(999, mockUser1Id)).rejects.toThrow(
        'Todo not found'
      );
    });

    it('should throw an error if the todo does not belong to the user', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(mockTodo);

      await expect(todoService.findById(mockTodo.id, mockUser2Id)).rejects.toThrow(
        'Todo not found'
      );
    });

    it('should return the todo if found and belongs to the user', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(mockTodo);

      const result = await todoService.findById(mockTodo.id, mockUser1Id);

      expect(todoRepository.findById).toHaveBeenCalledWith(mockTodo.id);
      expect(result).toEqual(mockTodo);
    });
  });

  describe('update', () => {
    it('should throw an error if trying to update a todo that does not belong to the user', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(mockTodo);
      const updateData = { title: 'Updated Title' };

      await expect(
        todoService.update(mockTodo.id, updateData, mockUser2Id)
      ).rejects.toThrow('Todo not found');
    });

    it('should call the repository to update the todo', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(mockTodo);
      vi.mocked(todoRepository.update).mockResolvedValue({
        ...mockTodo,
        title: 'Updated Title',
      });
      const updateData = { title: 'Updated Title' };

      const result = await todoService.update(
        mockTodo.id,
        updateData,
        mockUser1Id
      );

      expect(todoRepository.update).toHaveBeenCalledWith(mockTodo.id, updateData);
      expect(result.title).toBe('Updated Title');
    });
  });

  describe('delete', () => {
    it('should throw an error if trying to delete a todo that does not belong to the user', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(mockTodo);

      await expect(todoService.delete(mockTodo.id, mockUser2Id)).rejects.toThrow(
        'Todo not found'
      );
    });

    it('should call the repository to delete the todo', async () => {
      vi.mocked(todoRepository.findById).mockResolvedValue(mockTodo);
      vi.mocked(todoRepository.delete).mockResolvedValue(mockTodo);

      await todoService.delete(mockTodo.id, mockUser1Id);

      expect(todoRepository.delete).toHaveBeenCalledWith(mockTodo.id);
    });
  });
});
