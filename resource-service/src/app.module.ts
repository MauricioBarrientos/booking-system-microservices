import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResourceModule } from './resource.module';
import { Resource } from './entities/resource.entity';
import { TimeSlot } from './entities/timeslot.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'admin',
      password: process.env.DB_PASSWORD || 'secret',
      database: process.env.DB_NAME || 'booking',
      entities: [Resource, TimeSlot],
      synchronize: true, // Note: Don't use synchronize in production
    }),
    ResourceModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}