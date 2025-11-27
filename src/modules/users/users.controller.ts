import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { PermissionsGuard } from '@common/guards/permissions.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { Permissions } from '@common/decorators/permissions.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { ApiPaginatedResponse } from '@common/decorators/api-paginated-response.decorator';
import { ParseUUIDPipe } from '@common/pipes/parse-uuid.pipe';
import { Role } from '@common/constants/roles.constant';
import { Permission } from '@common/constants/permissions.constant';
import { JwtPayload } from '@common/interfaces/jwt-payload.interface';
import {
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
} from '@application/dtos/user.dto';
import { PaginationQueryDto } from '@application/dtos/pagination.dto';
import {
  CreateUserCommand,
  UpdateUserCommand,
  DeleteUserCommand,
} from '@application/commands/user';
import { GetUserQuery, GetUsersQuery } from '@application/queries/user';

/**
 * Users Controller
 * Handles user CRUD operations
 *
 * Features:
 * - CQRS pattern with CommandBus/QueryBus
 * - Role-based access control
 * - Permission-based access control
 * - Swagger documentation
 */
@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @Roles(Role.ADMIN)
  @Permissions(Permission.USER_CREATE)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const user = await this.commandBus.execute(
      new CreateUserCommand(
        createUserDto.firstName,
        createUserDto.lastName,
        createUserDto.email,
        createUserDto.password,
        createUserDto.role,
      ),
    );
    return this.toUserResponse(user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.MODERATOR)
  @Permissions(Permission.USER_LIST)
  @ApiOperation({ summary: 'Get all users with pagination' })
  @ApiPaginatedResponse(UserResponseDto)
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.queryBus.execute(
      new GetUsersQuery({
        page: query.page,
        limit: query.limit,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
      }),
    );

    return {
      data: result.data.map((user) => this.toUserResponse(user)),
      meta: result.meta,
    };
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  async getProfile(@CurrentUser() user: JwtPayload): Promise<UserResponseDto> {
    const result = await this.queryBus.execute(new GetUserQuery(user.sub));
    return this.toUserResponse(result);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.MODERATOR)
  @Permissions(Permission.USER_READ)
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({ name: 'id', description: 'User ID', format: 'uuid' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    const user = await this.queryBus.execute(new GetUserQuery(id));
    return this.toUserResponse(user);
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @Permissions(Permission.USER_UPDATE)
  @ApiOperation({ summary: 'Update user' })
  @ApiParam({ name: 'id', description: 'User ID', format: 'uuid' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.commandBus.execute(
      new UpdateUserCommand(id, updateUserDto),
    );
    return this.toUserResponse(user);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @Permissions(Permission.USER_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user (soft delete)' })
  @ApiParam({ name: 'id', description: 'User ID', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.commandBus.execute(new DeleteUserCommand(id, false));
  }

  private toUserResponse(user: any): UserResponseDto {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
