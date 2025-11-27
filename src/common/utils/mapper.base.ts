/**
 * Base Mapper Interface
 * Defines contract for entity-DTO transformations
 */
export interface IMapper<Entity, DTO, CreateDTO = any, UpdateDTO = any> {
  toDTO(entity: Entity): DTO;
  toDTOList(entities: Entity[]): DTO[];
  toEntity?(dto: CreateDTO): Entity;
  toUpdateEntity?(dto: UpdateDTO, entity: Entity): Entity;
}

/**
 * Abstract Base Mapper
 * Provides common mapping functionality
 */
export abstract class BaseMapper<Entity, DTO, CreateDTO = any, UpdateDTO = any>
  implements IMapper<Entity, DTO, CreateDTO, UpdateDTO>
{
  /**
   * Convert entity to DTO
   */
  abstract toDTO(entity: Entity): DTO;

  /**
   * Convert entity list to DTO list
   */
  toDTOList(entities: Entity[]): DTO[] {
    return entities.map((entity) => this.toDTO(entity));
  }

  /**
   * Convert create DTO to entity (optional)
   */
  toEntity?(dto: CreateDTO): Entity;

  /**
   * Apply update DTO to existing entity (optional)
   */
  toUpdateEntity?(dto: UpdateDTO, entity: Entity): Entity;

  /**
   * Map paginated result
   */
  toPaginatedDTO<Meta>(result: { data: Entity[]; meta: Meta }): { data: DTO[]; meta: Meta } {
    return {
      data: this.toDTOList(result.data),
      meta: result.meta,
    };
  }
}
