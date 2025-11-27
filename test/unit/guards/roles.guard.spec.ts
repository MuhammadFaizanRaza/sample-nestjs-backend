import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../../../src/common/guards/roles.guard';
import { Role } from '../../../src/common/constants/roles.constant';
import { ROLES_KEY } from '../../../src/common/decorators/roles.decorator';

/**
 * Roles Guard Unit Tests
 * Tests role-based access control logic
 */
describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  const mockExecutionContext = (user: any, roles?: Role[]) => {
    const mockContext = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({ user }),
      }),
    } as unknown as ExecutionContext;

    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(roles);

    return mockContext;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<RolesGuard>(RolesGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should allow access when no roles are required', () => {
    const context = mockExecutionContext({ role: Role.USER }, undefined);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access when user has required role', () => {
    const context = mockExecutionContext({ role: Role.ADMIN }, [Role.ADMIN]);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access based on role hierarchy (ADMIN can access USER routes)', () => {
    const context = mockExecutionContext({ role: Role.ADMIN }, [Role.USER]);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access based on role hierarchy (SUPER_ADMIN can access ADMIN routes)', () => {
    const context = mockExecutionContext({ role: Role.SUPER_ADMIN }, [
      Role.ADMIN,
    ]);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should deny access when user does not have required role', () => {
    const context = mockExecutionContext({ role: Role.USER }, [Role.ADMIN]);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('should deny access when user object is missing', () => {
    const context = mockExecutionContext(null, [Role.USER]);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('should allow access if user has any of the required roles', () => {
    const context = mockExecutionContext({ role: Role.MODERATOR }, [
      Role.ADMIN,
      Role.MODERATOR,
    ]);

    expect(guard.canActivate(context)).toBe(true);
  });
});
