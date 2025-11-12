import { Request, Response } from 'express';
import { todoService } from '../services/todoService';
import {
  createTodoSchema,
  updateTodoSchema,
} from '../repositories/todoRepository';
import logger from '../lib/logger'; // Import the logger

export const todoController = {
  async create(req: Request, res: Response) {
    try {
      const data = createTodoSchema.parse({ ...req.body, userId: req.user.id });
      const todo = await todoService.create(data);
      res.status(201).json(todo);
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(400).json({ error: error.message });
    }
  },

  async findAllByUser(req: Request, res: Response) {
    try {
      const todos = await todoService.findAllByUser(req.user.id);
      res.status(200).json(todos);
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(400).json({ error: error.message });
    }
  },

  async findById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id, 10);
      const todo = await todoService.findById(id, req.user.id);
      res.status(200).json(todo);
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(404).json({ error: error.message });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id, 10);
      const data = updateTodoSchema.parse(req.body);
      const todo = await todoService.update(id, data, req.user.id);
      res.status(200).json(todo);
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(400).json({ error: error.message });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id, 10);
      await todoService.delete(id, req.user.id);
      res.status(204).send();
    } catch (error: any) {
      logger.error(error.message, { stack: error.stack });
      res.status(404).json({ error: error.message });
    }
  },
};