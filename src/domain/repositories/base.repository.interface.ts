import { FindOptionsWhere, DeepPartial } from 'typeorm';

/**
 * Pagination options interface
 */
export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Paginated result interface
 */
export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

/**
 * Base Repository Interface
 * Defines the contract for all repositories
 *
 * Follows Repository Pattern for clean architecture
 */
export interface IBaseRepository<T> {
  /**
   * Find entity by ID
   */
  findById(id: string): Promise<T | null>;

  /**
   * Find entity by ID or throw error
   */
  findByIdOrFail(id: string): Promise<T>;

  /**
   * Find one entity matching criteria
   */
  findOne(where: FindOptionsWhere<T>): Promise<T | null>;

  /**
   * Find all entities matching criteria
   */
  findMany(where?: FindOptionsWhere<T>): Promise<T[]>;

  /**
   * Find entities with pagination
   */
  findPaginated(
    options: PaginationOptions,
    where?: FindOptionsWhere<T>,
  ): Promise<PaginatedResult<T>>;

  /**
   * Create and save a new entity
   */
  create(data: DeepPartial<T>): Promise<T>;

  /**
   * Update an existing entity
   */
  update(id: string, data: DeepPartial<T>): Promise<T>;

  /**
   * Soft delete an entity
   */
  softDelete(id: string): Promise<void>;

  /**
   * Hard delete an entity
   */
  delete(id: string): Promise<void>;

  /**
   * Restore a soft-deleted entity
   */
  restore(id: string): Promise<void>;

  /**
   * Check if entity exists
   */
  exists(where: FindOptionsWhere<T>): Promise<boolean>;

  /**
   * Count entities matching criteria
   */
  count(where?: FindOptionsWhere<T>): Promise<number>;
}
