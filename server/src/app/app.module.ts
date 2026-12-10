import { Module } from '@nestjs/common';
import { AppController } from '@server/app/app.controller';
import { AppService } from '@server/app/app.service';

@Module({
  controllers: [AppController],
  providers: [AppService],
})
export class RootEndpointModule {}
