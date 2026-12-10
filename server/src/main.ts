import 'dotenv/config';
import { AppModule } from '@server/app.module';
import { createApp } from '@server/app-bootstrap';

void createApp(AppModule).then((app) => app.listen(process.env.PORT ?? 3000));
