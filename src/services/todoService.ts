import {
  todoRepository,
  CreateTodoData,
  UpdateTodoData,
} from '../repositories/todoRepository';

export const todoService = {
  async create(data: CreateTodoData) {
    return todoRepository.create(data);
  },

  async findAllByUser(userId: number) {
    return todoRepository.findAllByUser(userId);
  },

  async findById(id: number, userId: number) {
    const todo = await todoRepository.findById(id);
    if (!todo || todo.userId !== userId) {
      throw new Error('Todo not found');
    }
    return todo;
  },

  async update(id: number, data: UpdateTodoData, userId: number) {
    await this.findById(id, userId); // Ensure the user owns the todo
    return todoRepository.update(id, data);
  },

  async delete(id: number, userId: number) {
    await this.findById(id, userId); // Ensure the user owns the todo
    return todoRepository.delete(id);
  },
};