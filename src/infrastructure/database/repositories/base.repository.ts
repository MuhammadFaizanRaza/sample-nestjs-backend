import {
  Repository,
  FindOptionsWhere,
  DeepPartial,
  EntityTarget,
  DataSource,
} from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import {
  IBaseRepository,
  PaginationOptions,
  PaginatedResult,
} from '@domain/repositories/base.repository.interface';
import { BaseEntity } from '@domain/entities/base.entity';

/**
 * Abstract Base Repository Implementation
 * Provides common CRUD operations for all repositories
 *
 * Features:
 * - Type-safe operations with generics
 * - Pagination support
 * - Soft delete support
 * - Optimistic locking
 */
export abstract class BaseRepository<T extends BaseEntity>
  implements IBaseRepository<T>
{
  protected readonly repository: Repository<T>;

  constructor(
    protected readonly dataSource: DataSource,
    entity: EntityTarget<T>,
  ) {
    this.repository = dataSource.getRepository(entity);
  }

  async findById(id: string): Promise<T | null> {
    return this.repository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
  }

  async findByIdOrFail(id: string): Promise<T> {
    const entity = await this.findById(id);
    if (!entity) {
      throw new NotFoundException({
        statusCode: 404,
        error: 'Not Found',
        message: `Entity with ID ${id} not found`,
        code: 'ENTITY_NOT_FOUND',
      });
    }
    return entity;
  }

  async findOne(where: FindOptionsWhere<T>): Promise<T | null> {
    return this.repository.findOne({ where });
  }

  async findMany(where?: FindOptionsWhere<T>): Promise<T[]> {
    return this.repository.find({ where });
  }

  async findPaginated(
    options: PaginationOptions,
    where?: FindOptionsWhere<T>,
  ): Promise<PaginatedResult<T>> {
    const { page, limit, sortBy = 'createdAt', sortOrder = 'DESC' } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      where,
      skip,
      take: limit,
      order: { [sortBy]: sortOrder } as any,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async update(id: string, data: DeepPartial<T>): Promise<T> {
    const entity = await this.findByIdOrFail(id);
    const merged = this.repository.merge(entity, data);
    return this.repository.save(merged);
  }

  async softDelete(id: string): Promise<void> {
    await this.findByIdOrFail(id);
    await this.repository.softDelete(id);
  }

  async delete(id: string): Promise<void> {
    await this.findByIdOrFail(id);
    await this.repository.delete(id);
  }

  async restore(id: string): Promise<void> {
    await this.repository.restore(id);
  }

  async exists(where: FindOptionsWhere<T>): Promise<boolean> {
    const count = await this.repository.count({ where });
    return count > 0;
  }

  async count(where?: FindOptionsWhere<T>): Promise<number> {
    return this.repository.count({ where });
  }

  /**
   * Execute operations in a transaction
   */
  async executeInTransaction<R>(
    operation: (repository: Repository<T>) => Promise<R>,
  ): Promise<R> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await operation(
        queryRunner.manager.getRepository(this.repository.target),
      );
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
