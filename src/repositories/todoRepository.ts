import { prisma } from '../lib/prisma';
import { z } from 'zod';

export const createTodoSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  userId: z.number(),
});

export const updateTodoSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  completed: z.boolean().optional(),
});

export type CreateTodoData = z.infer<typeof createTodoSchema>;
export type UpdateTodoData = z.infer<typeof updateTodoSchema>;

export const todoRepository = {
  async create(data: CreateTodoData) {
    return prisma.todo.create({ data });
  },

  async findAllByUser(userId: number) {
    return prisma.todo.findMany({ where: { userId } });
  },

  async findById(id: number) {
    return prisma.todo.findUnique({ where: { id } });
  },

  async update(id: number, data: UpdateTodoData) {
    return prisma.todo.update({ where: { id }, data });
  },

  async delete(id: number) {
    return prisma.todo.delete({ where: { id } });
  },
};
