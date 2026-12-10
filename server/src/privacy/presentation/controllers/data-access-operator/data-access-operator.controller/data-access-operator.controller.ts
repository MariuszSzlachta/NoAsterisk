import type { PackageGenerationStatus } from '@privacy/application/queries/get-package-generation-status/types';
import { GetPackageGenerationStatusHandler } from '@privacy/application/queries/get-package-generation-status';
import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  StreamableFile,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { OpenDataAccessRequestHandler } from '@privacy/application/commands/open-data-access-request';
import { UpdateDataAccessRequestHandler } from '@privacy/application/commands/update-data-access-request';
import { PrepareDataAccessPackageHandler } from '@privacy/application/commands/prepare-data-access-package';
import type { PrepareDataAccessPackageResult } from '@privacy/application/commands/prepare-data-access-package/types';
import { ChangeDeliveryAccessHandler } from '@privacy/application/commands/change-delivery-access';
import type { DeliveryCredentials } from '@privacy/application/commands/change-delivery-access/types';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { PreviewDataAccessPackageHandler } from '@privacy/application/queries/preview-data-access-package';
import { privacyInputFields } from '@privacy/presentation/schemas/privacy-input-fields';
import { openDataAccessSchema } from '@privacy/presentation/schemas/open-data-access';
import { updateDataAccessSchema } from '@privacy/presentation/schemas/update-data-access';
import { prepareDataAccessSchema } from '@privacy/presentation/schemas/prepare-data-access';
import { changeDeliverySchema } from '@privacy/presentation/schemas/change-delivery';
import { PrivacyOperatorGuard } from '@privacy/presentation/guards/privacy-operator';
import { PrivacyHttpErrorFilter } from '@privacy/presentation/filters/privacy-http-error';
import { mapOperatorCase } from '@privacy/application/mappers/map-operator-case';
import type { PrivacyOperatorRequest } from '@privacy/presentation/dto/privacy-operator/types';
import type {
  OpenDataAccessDto,
  UpdateDataAccessDto,
  PrepareDataAccessDto,
  ChangeDeliveryDto,
} from '@privacy/presentation/dto/privacy-command/types';

@Controller('operator/privacy/data-access-requests')
@UseGuards(PrivacyOperatorGuard)
@UseFilters(PrivacyHttpErrorFilter)
export class DataAccessOperatorController {
  constructor(
    private readonly openRequest: OpenDataAccessRequestHandler,
    private readonly getRequest: GetDataAccessRequestHandler,
    private readonly updateRequest: UpdateDataAccessRequestHandler,
    private readonly preparePackage: PrepareDataAccessPackageHandler,
    private readonly getGenerationStatus: GetPackageGenerationStatusHandler,
    private readonly previewPackage: PreviewDataAccessPackageHandler,
    private readonly changeDelivery: ChangeDeliveryAccessHandler,
  ) {}

  @Post()
  @Header('Cache-Control', 'no-store')
  async open(
    @Req() req: PrivacyOperatorRequest,
    @Body(new ZodValidationPipe(openDataAccessSchema)) dto: OpenDataAccessDto,
  ): Promise<object> {
    return mapOperatorCase(
      await this.openRequest.execute(req.user.userId, dto),
    );
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  async find(@Param('id', ParseUUIDPipe) id: string): Promise<object> {
    return mapOperatorCase(await this.getRequest.execute(id));
  }

  @Post(':id/updates')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async update(
    @Req() req: PrivacyOperatorRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateDataAccessSchema))
    dto: UpdateDataAccessDto,
  ): Promise<object> {
    return mapOperatorCase(
      await this.updateRequest.execute(
        req.user.userId,
        id,
        dto.expectedVersion,
        dto.update,
      ),
    );
  }

  @Post(':id/packages')
  @Header('Cache-Control', 'no-store')
  async prepare(
    @Req() req: PrivacyOperatorRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(prepareDataAccessSchema))
    dto: PrepareDataAccessDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PrepareDataAccessPackageResult> {
    const result = await this.preparePackage.execute({
      id,
      actorRef: req.user.userId,
      ...dto,
    });
    if ('status' in result) {
      response.status(HttpStatus.ACCEPTED);
    }

    return result;
  }

  @Get(':id/package-generation/:version')
  @Header('Cache-Control', 'no-store')
  async generationStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Param(
      'version',
      ParseIntPipe,
      new ZodValidationPipe(privacyInputFields.revision),
    )
    version: number,
  ): Promise<PackageGenerationStatus> {
    return this.getGenerationStatus.execute(id, version);
  }

  @Get(':id/packages/:revision')
  @Header('Cache-Control', 'no-store')
  async preview(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('revision', ParseIntPipe) revision: number,
  ): Promise<StreamableFile> {
    const body = await this.previewPackage.execute(id, revision);
    return new StreamableFile(Buffer.from(body), { type: 'application/json' });
  }

  @Post(':id/delivery-access')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async delivery(
    @Req() req: PrivacyOperatorRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(changeDeliverySchema)) dto: ChangeDeliveryDto,
  ): Promise<DeliveryCredentials | undefined> {
    return this.changeDelivery.execute(
      req.user.userId,
      id,
      dto.expectedVersion,
      dto.change,
    );
  }
}
