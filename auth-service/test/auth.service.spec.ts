import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../src/auth.service';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let mockUserRepository: Partial<Repository<User>>;
  let mockJwtService: Partial<JwtService>;

  beforeEach(async () => {
    const users: any[] = [];

    mockUserRepository = {
      findOne: jest.fn((options) => {
        const user = users.find(u => u.email === options.where.email);
        return Promise.resolve(user || null);
      }),
      save: jest.fn((user) => {
        users.push(user);
        return Promise.resolve(user);
      }),
    };

    mockJwtService = {
      sign: jest.fn(() => 'mocked-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const name = 'John Doe';
      const email = 'john@example.com';
      const password = 'password123';

      const result = await service.register(name, email, password);

      expect(result.accessToken).toBe('mocked-jwt-token');
      expect(result.refreshToken).toBe('mocked-jwt-token');
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if user already exists', async () => {
      const existingUser = {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        passwordHash: 'hashed-password',
        role: 'user' as const,
      };

      (mockUserRepository.findOne as jest.Mock).mockResolvedValue(existingUser);

      await expect(service.register('John Doe', 'john@example.com', 'password123'))
        .rejects
        .toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should login a user with valid credentials', async () => {
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);

      const existingUser = {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        passwordHash: hashedPassword,
        role: 'user' as const,
      };

      (mockUserRepository.findOne as jest.Mock).mockResolvedValue(existingUser);

      const result = await service.login('john@example.com', 'password123');

      expect(result.accessToken).toBe('mocked-jwt-token');
      expect(result.refreshToken).toBe('mocked-jwt-token');
      expect(result.user.email).toBe('john@example.com');
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      (mockUserRepository.findOne as jest.Mock).mockResolvedValue(null);

      await expect(service.login('nonexistent@example.com', 'wrongpassword'))
        .rejects
        .toThrow(UnauthorizedException);
    });
  });
});