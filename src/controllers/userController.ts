import { Request, Response } from 'express';
import { userService } from '../services/userService';
import { createUserSchema } from '../repositories/userRepository';
import logger from '../lib/logger'; // Import the logger

export const userController = {
  async register(req: Request, res: Response) {
    try {
      const data = createUserSchema.parse(req.body);
      const user = await userService.register(data);
      res.status(201).json(user);
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(400).json({ error: error.message });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const result = await userService.login(email, password);
      res.status(200).json(result);
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(401).json({ error: error.message });
    }
  },
};
