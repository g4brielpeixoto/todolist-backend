import { prisma } from '../lib/prisma';
import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
});

export type CreateUserData = z.infer<typeof createUserSchema>;

export const userRepository = {
  async create(data: CreateUserData) {
    return prisma.user.create({ data });
  },

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async findById(id: number) {
    return prisma.user.findUnique({ where: { id } });
  },
};
