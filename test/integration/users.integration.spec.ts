import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../../src/common/constants/roles.constant';
import { ROLE_PERMISSIONS } from '../../src/common/constants/permissions.constant';

/**
 * Users API Integration Tests
 * Tests the complete request/response cycle
 *
 * Note: These tests require a running database and Redis
 * Use docker-compose for test environment
 */
describe('Users API (Integration)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let jwtService: JwtService;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    dataSource = app.get(DataSource);
    jwtService = app.get(JwtService);

    // Generate test tokens
    adminToken = jwtService.sign({
      sub: 'admin-id',
      email: 'admin@test.com',
      role: Role.ADMIN,
      permissions: ROLE_PERMISSIONS[Role.ADMIN],
    });

    userToken = jwtService.sign({
      sub: 'user-id',
      email: 'user@test.com',
      role: Role.USER,
      permissions: ROLE_PERMISSIONS[Role.USER],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/users', () => {
    it('should create a user when admin', async () => {
      const createUserDto = {
        firstName: 'Test',
        lastName: 'User',
        email: `test-${Date.now()}@example.com`,
        password: 'SecureP@ss123',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createUserDto)
        .expect(201);

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.email).toBe(createUserDto.email);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should reject creation without admin role', async () => {
      const createUserDto = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test2@example.com',
        password: 'SecureP@ss123',
      };

      await request(app.getHttpServer())
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${userToken}`)
        .send(createUserDto)
        .expect(403);
    });

    it('should validate input data', async () => {
      const invalidDto = {
        firstName: 'T',
        email: 'invalid-email',
        password: 'weak',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidDto)
        .expect(400);

      expect(response.body.validationErrors).toBeDefined();
    });
  });

  describe('GET /api/v1/users', () => {
    it('should return paginated users for admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({ page: 1, limit: 10 })
        .expect(200);

      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.meta).toHaveProperty('total');
      expect(response.body.meta).toHaveProperty('page');
      expect(response.body.meta).toHaveProperty('limit');
    });

    it('should reject access for regular user', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  describe('GET /api/v1/users/me', () => {
    it('should return current user profile', async () => {
      // This would need a real user in the database
      // For now, we test that authentication is required
      await request(app.getHttpServer())
        .get('/api/v1/users/me')
        .expect(401);
    });
  });

  describe('GET /api/v1/users/:id', () => {
    it('should return 404 for non-existent user', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/users/123e4567-e89b-12d3-a456-426614174000')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('should validate UUID format', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/users/invalid-uuid')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);
    });
  });
});
