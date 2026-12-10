import { InviteCode } from '@invite-codes/domain/invite-code';
import type { InviteCodeResponseDto } from '@invite-codes/application/dto/invite-code-response';
import { getInviteCodeResponseStatus } from '@invite-codes/application/mappers/get-invite-code-response-status';

export class InviteCodeResponseMapper {
  static toDto(entity: InviteCode): InviteCodeResponseDto {
    return {
      id: entity.id,
      code: entity.code,
      status: getInviteCodeResponseStatus(entity),
      createdAt: entity.createdAt.toISOString(),
      expiresAt: entity.expiresAt?.toISOString() ?? null,
      usedBy: entity.usedBy ?? null,
      usedAt: entity.usedAt?.toISOString() ?? null,
    };
  }

  static toDtoList(
    entities: ReadonlyArray<InviteCode>,
  ): ReadonlyArray<InviteCodeResponseDto> {
    return entities.map((entity) => InviteCodeResponseMapper.toDto(entity));
  }
}
