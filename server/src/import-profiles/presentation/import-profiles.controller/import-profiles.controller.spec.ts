import { Test } from '@nestjs/testing';
import { ImportProfileResponseDto } from '@import-profiles/application/dto/import-profile-response.dto';
import { CreateImportProfileHandler } from '@import-profiles/application/commands/create-import-profile.handler';
import { UpdateImportProfileHandler } from '@import-profiles/application/commands/update-import-profile.handler';
import { DeleteImportProfileHandler } from '@import-profiles/application/commands/delete-import-profile.handler';
import { GetImportProfilesHandler } from '@import-profiles/application/queries/get-import-profiles.handler';
import { GetImportProfileByIdHandler } from '@import-profiles/application/queries/get-import-profile-by-id.handler';
import { DetectImportProfileHandler } from '@import-profiles/application/queries/detect-import-profile.handler';
import { ImportProfilesController } from '@import-profiles/presentation/import-profiles.controller';
import type { CurrentUserPayload } from '@auth/presentation/decorators/current-user.decorator';
import type { CreateImportProfileDto } from '@import-profiles/presentation/import-profile.dto';

describe('ImportProfilesController', () => {
  it('delegates profile routes and maps missing results to NotFound', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ImportProfilesController],
      providers: [
        {
          provide: CreateImportProfileHandler,
          useValue: {
            execute: jest.fn<
              ReturnType<CreateImportProfileHandler['execute']>,
              Parameters<CreateImportProfileHandler['execute']>
            >(),
          },
        },
        {
          provide: UpdateImportProfileHandler,
          useValue: {
            execute: jest.fn<
              ReturnType<UpdateImportProfileHandler['execute']>,
              Parameters<UpdateImportProfileHandler['execute']>
            >(),
          },
        },
        {
          provide: DeleteImportProfileHandler,
          useValue: {
            execute: jest.fn<
              ReturnType<DeleteImportProfileHandler['execute']>,
              Parameters<DeleteImportProfileHandler['execute']>
            >(),
          },
        },
        {
          provide: GetImportProfilesHandler,
          useValue: {
            execute: jest.fn<
              ReturnType<GetImportProfilesHandler['execute']>,
              Parameters<GetImportProfilesHandler['execute']>
            >(),
          },
        },
        {
          provide: GetImportProfileByIdHandler,
          useValue: {
            execute: jest.fn<
              ReturnType<GetImportProfileByIdHandler['execute']>,
              Parameters<GetImportProfileByIdHandler['execute']>
            >(),
          },
        },
        {
          provide: DetectImportProfileHandler,
          useValue: {
            execute: jest.fn<
              ReturnType<DetectImportProfileHandler['execute']>,
              Parameters<DetectImportProfileHandler['execute']>
            >(),
          },
        },
      ],
    }).compile();
    const controller = moduleRef.get(ImportProfilesController);
    const createHandler = moduleRef.get(CreateImportProfileHandler);
    const updateHandler = moduleRef.get(UpdateImportProfileHandler);
    const deleteHandler = moduleRef.get(DeleteImportProfileHandler);
    const getProfilesHandler = moduleRef.get(GetImportProfilesHandler);
    const getByIdHandler = moduleRef.get(GetImportProfileByIdHandler);
    const detectHandler = moduleRef.get(DetectImportProfileHandler);
    const user: CurrentUserPayload = {
      userId: 'user-id',
      workspaceId: 'workspace-id',
      role: 'user',
    };
    const profile: ImportProfileResponseDto = {
      id: 'profile-id',
      workspaceId: 'workspace-id',
      name: 'Bank CSV',
      columnMappings: [
        { sourceColumn: 'Date', targetField: 'date', isRequired: true },
      ],
      parserConfig: {
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'yyyy-MM-dd',
        encoding: 'utf-8',
      },
      anonymizationConfig: { fieldsToAnonymize: ['account'], strategy: 'Mask' },
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const createDto: CreateImportProfileDto = {
      name: profile.name,
      columnMappings: profile.columnMappings.map((mapping) => ({ ...mapping })),
      parserConfig: profile.parserConfig,
      anonymizationConfig: {
        fieldsToAnonymize: [...profile.anonymizationConfig.fieldsToAnonymize],
        strategy: profile.anonymizationConfig.strategy,
      },
    };
    jest.spyOn(createHandler, 'execute').mockResolvedValue(profile);
    await expect(controller.create(user, createDto)).resolves.toEqual(profile);
    expect(createHandler.execute).toHaveBeenCalledWith({
      workspaceId: user.workspaceId,
      ...createDto,
    });

    jest.spyOn(getProfilesHandler, 'execute').mockResolvedValue([profile]);
    await expect(controller.findAll(user)).resolves.toEqual([profile]);
    expect(getProfilesHandler.execute).toHaveBeenCalledWith(user.workspaceId);

    jest.spyOn(getByIdHandler, 'execute').mockResolvedValue(profile);
    await expect(controller.findOne(user, profile.id)).resolves.toEqual(
      profile,
    );
    expect(getByIdHandler.execute).toHaveBeenCalledWith(
      user.workspaceId,
      profile.id,
    );
    jest.spyOn(getByIdHandler, 'execute').mockResolvedValue(undefined);
    await expect(controller.findOne(user, profile.id)).rejects.toThrow(
      `Import profile '${profile.id}' not found`,
    );

    jest.spyOn(updateHandler, 'execute').mockResolvedValue(profile);
    await expect(
      controller.update(user, profile.id, { name: 'Updated CSV' }),
    ).resolves.toEqual(profile);
    expect(updateHandler.execute).toHaveBeenCalledWith({
      workspaceId: user.workspaceId,
      id: profile.id,
      name: 'Updated CSV',
    });
    jest.spyOn(updateHandler, 'execute').mockResolvedValue(undefined);
    await expect(
      controller.update(user, profile.id, { name: 'Updated CSV' }),
    ).rejects.toThrow(`Import profile '${profile.id}' not found`);

    jest.spyOn(deleteHandler, 'execute').mockResolvedValue(true);
    await expect(controller.delete(user, profile.id)).resolves.toBeUndefined();
    expect(deleteHandler.execute).toHaveBeenCalledWith({
      workspaceId: user.workspaceId,
      id: profile.id,
    });
    jest.spyOn(deleteHandler, 'execute').mockResolvedValue(false);
    await expect(controller.delete(user, profile.id)).rejects.toThrow(
      `Import profile '${profile.id}' not found`,
    );

    jest.spyOn(detectHandler, 'execute').mockResolvedValue(profile);
    await expect(
      controller.detect(user, { headers: ['Date'] }),
    ).resolves.toEqual(profile);
    expect(detectHandler.execute).toHaveBeenCalledWith({
      workspaceId: user.workspaceId,
      headers: ['Date'],
    });
    jest.spyOn(detectHandler, 'execute').mockResolvedValue(undefined);
    await expect(
      controller.detect(user, { headers: ['Date'] }),
    ).rejects.toThrow('No matching import profile found');

    await moduleRef.close();
  });
});
