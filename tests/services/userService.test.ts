import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { userService } from '../../src/services/userService';
import { userRepository } from '../../src/repositories/userRepository';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock the repository
vi.mock('../../src/repositories/userRepository');
vi.mock('bcryptjs');
vi.mock('jsonwebtoken');

describe('UserService', () => {
  const mockUser = {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashedpassword',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const originalJwtSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    vi.resetAllMocks();
    process.env.JWT_SECRET = 'test-secret';
  });

  afterEach(() => {
    process.env.JWT_SECRET = originalJwtSecret;
  });

  describe('register', () => {
    it('should throw an error if user already exists', async () => {
      vi.mocked(userRepository.findByEmail).mockResolvedValue(mockUser);

      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      await expect(userService.register(userData)).rejects.toThrow(
        'User already exists'
      );
    });

    it('should create a new user with a hashed password', async () => {
      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashedpassword');
      vi.mocked(userRepository.create).mockResolvedValue({
        ...mockUser,
        name: 'New User',
        email: 'new@example.com',
      });

      const userData = {
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
      };

      const result = await userService.register(userData);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(bcrypt.hash).toHaveBeenCalledWith(userData.password, 10);
      expect(userRepository.create).toHaveBeenCalledWith({
        ...userData,
        password: 'hashedpassword',
      });
      expect(result.email).toBe(userData.email);
    });
  });

  describe('login', () => {
    it('should throw an error for invalid credentials if user not found', async () => {
      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);

      await expect(
        userService.login('wrong@example.com', 'password123')
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw an error for invalid password', async () => {
      vi.mocked(userRepository.findByEmail).mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(false);

      await expect(
        userService.login('test@example.com', 'wrongpassword')
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw an error if JWT_SECRET is not set', async () => {
      delete process.env.JWT_SECRET;
      vi.mocked(userRepository.findByEmail).mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true);

      await expect(
        userService.login('test@example.com', 'password123')
      ).rejects.toThrow('JWT_SECRET not set');
    });

    it('should return a user and token on successful login', async () => {
      vi.mocked(userRepository.findByEmail).mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true);
      vi.mocked(jwt.sign).mockReturnValue('test-token');

      const result = await userService.login(
        'test@example.com',
        'password123'
      );

      expect(jwt.sign).toHaveBeenCalledWith({ id: mockUser.id }, 'test-secret', {
        expiresIn: '1d',
      });
      expect(result.token).toBe('test-token');
      expect(result.user).toEqual(mockUser);
    });
  });
});