import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '@domain/repositories/user.repository.interface';
import {
  PaginationOptions,
  PaginatedResult,
} from '@domain/repositories/base.repository.interface';
import { UserEntity } from '@infrastructure/database/entities/user.entity';

/**
 * Get Users with Pagination Query
 */
export class GetUsersQuery implements IQuery {
  constructor(
    public readonly options: PaginationOptions,
    public readonly filters?: {
      isActive?: boolean;
      role?: string;
    },
  ) {}
}

/**
 * Get Users Query Handler
 */
@QueryHandler(GetUsersQuery)
export class GetUsersQueryHandler implements IQueryHandler<GetUsersQuery> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(query: GetUsersQuery): Promise<PaginatedResult<UserEntity>> {
    const { options, filters } = query;

    const where: any = {};

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters?.role) {
      where.role = filters.role;
    }

    return this.userRepository.findPaginated(options, where);
  }
}
