import { Injectable, Inject } from '@nestjs/common';
import {
  USER_REPOSITORY,
  UserRepository,
} from '@auth/domain/ports/user.repository';
import { mapAdminUserToDto } from '@user-settings/application/mappers/map-admin-user-to-dto';
import type { AdminUserDto } from '@user-settings/application/queries/get-all-users.handler/types';

@Injectable()
export class GetAllUsersHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
  ) {}

  async execute(): Promise<ReadonlyArray<AdminUserDto>> {
    const users = await this.userRepo.findAll();
    return users.map(mapAdminUserToDto);
  }
}
