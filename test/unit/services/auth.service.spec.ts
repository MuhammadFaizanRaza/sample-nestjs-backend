import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { AuthService } from '../../../src/modules/auth/auth.service';
import { USER_REPOSITORY } from '../../../src/domain/repositories/user.repository.interface';
import { Role } from '../../../src/common/constants/roles.constant';

/**
 * Auth Service Unit Tests
 * Tests authentication logic in isolation
 *
 * Features:
 * - Mocked dependencies
 * - Edge case coverage
 * - Error scenario testing
 */
describe('AuthService', () => {
  let service: AuthService;
  let userRepository: any;
  let jwtService: any;
  let configService: any;

  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    password: '$2b$12$hashedpassword',
    role: Role.USER,
    isActive: true,
    isLocked: jest.fn().mockReturnValue(false),
    comparePassword: jest.fn(),
  };

  beforeEach(async () => {
    // Mock UserRepository
    userRepository = {
      findByEmail: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      create: jest.fn(),
      updateLastLogin: jest.fn(),
      incrementFailedLoginAttempts: jest.fn(),
      resetFailedLoginAttempts: jest.fn(),
      lockAccount: jest.fn(),
      updateRefreshTokenHash: jest.fn(),
    };

    // Mock JwtService
    jwtService = {
      sign: jest.fn().mockReturnValue('mock-token'),
      verify: jest.fn(),
    };

    // Mock ConfigService
    configService = {
      get: jest.fn((key: string) => {
        const config: Record<string, string> = {
          'jwt.secret': 'test-secret-key-for-testing-purposes',
          'jwt.expiresIn': '15m',
          'jwt.refreshSecret': 'test-refresh-secret',
          'jwt.refreshExpiresIn': '7d',
        };
        return config[key];
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: USER_REPOSITORY,
          useValue: userRepository,
        },
        {
          provide: JwtService,
          useValue: jwtService,
        },
        {
          provide: ConfigService,
          useValue: configService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      email: 'new@example.com',
      password: 'SecureP@ss123',
      firstName: 'Jane',
      lastName: 'Doe',
    };

    it('should register a new user successfully', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.create.mockResolvedValue({
        ...mockUser,
        email: registerDto.email,
      });

      const result = await service.register(registerDto);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(registerDto.email);
      expect(userRepository.create).toHaveBeenCalledWith(registerDto);
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.tokenType).toBe('Bearer');
    });

    it('should throw ConflictException if email exists', async () => {
      userRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'SecureP@ss123',
    };
    const ip = '127.0.0.1';

    it('should login successfully with valid credentials', async () => {
      mockUser.comparePassword.mockResolvedValue(true);
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      const result = await service.login(loginDto, ip);

      expect(userRepository.findByEmailWithPassword).toHaveBeenCalledWith(
        loginDto.email,
      );
      expect(mockUser.comparePassword).toHaveBeenCalledWith(loginDto.password);
      expect(userRepository.updateLastLogin).toHaveBeenCalledWith(
        mockUser.id,
        ip,
      );
      expect(result).toHaveProperty('accessToken');
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      userRepository.findByEmailWithPassword.mockResolvedValue(null);

      await expect(service.login(loginDto, ip)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      mockUser.comparePassword.mockResolvedValue(false);
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);
      userRepository.incrementFailedLoginAttempts.mockResolvedValue(1);

      await expect(service.login(loginDto, ip)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(userRepository.incrementFailedLoginAttempts).toHaveBeenCalledWith(
        mockUser.id,
      );
    });

    it('should lock account after max failed attempts', async () => {
      mockUser.comparePassword.mockResolvedValue(false);
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);
      userRepository.incrementFailedLoginAttempts.mockResolvedValue(5);

      await expect(service.login(loginDto, ip)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(userRepository.lockAccount).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for locked account', async () => {
      mockUser.isLocked.mockReturnValue(true);
      userRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      await expect(service.login(loginDto, ip)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException for inactive account', async () => {
      userRepository.findByEmailWithPassword.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await expect(service.login(loginDto, ip)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('logout', () => {
    it('should invalidate refresh token on logout', async () => {
      const userId = mockUser.id;

      await service.logout(userId);

      expect(userRepository.updateRefreshTokenHash).toHaveBeenCalledWith(
        userId,
        null,
      );
    });
  });
});
