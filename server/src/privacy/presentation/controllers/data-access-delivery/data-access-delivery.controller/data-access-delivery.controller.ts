import {
  Body,
  Controller,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  StreamableFile,
  UseFilters,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '@shared/presentation/public.decorator';
import { THROTTLE_SENSITIVE } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { RedeemDataAccessPackageHandler } from '@privacy/application/commands/redeem-data-access-package';
import { PrivacyHttpErrorFilter } from '@privacy/presentation/filters/privacy-http-error';
import { redeemDataAccessSchema } from '@privacy/presentation/schemas/redeem-data-access';
import type { RedeemDataAccessDto } from '@privacy/presentation/dto/privacy-command/types';

@Controller('privacy/data-access-delivery')
@UseFilters(PrivacyHttpErrorFilter)
export class DataAccessDeliveryController {
  constructor(private readonly redeemPackage: RedeemDataAccessPackageHandler) {}

  @Post(':id')
  @Public()
  @HttpCode(200)
  @Throttle(THROTTLE_SENSITIVE)
  @Header('Cache-Control', 'no-store')
  async redeem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(redeemDataAccessSchema))
    dto: RedeemDataAccessDto,
  ): Promise<StreamableFile> {
    const body = await this.redeemPackage.execute(id, dto);
    return new StreamableFile(Buffer.from(body), {
      type: 'application/json',
      disposition: 'attachment; filename="noasterisk-data-access.json"',
    });
  }
}
