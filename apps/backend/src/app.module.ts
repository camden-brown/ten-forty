import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TenantModule } from './tenant/tenant.module';
import { GroupModule } from './group/group.module';
import { UserModule } from './user/user.module';
import { GroupUserModule } from './group-user/group-user.module';
import { Tenant } from './entities/tenant.entity';
import { Group } from './entities/group.entity';
import { User } from './entities/user.entity';
import { GroupUser } from './entities/group-user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_DATABASE', 'ten_forty'),
        entities: [Tenant, Group, User, GroupUser],
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/backend/src/schema.gql'),
      sortSchema: true,
      introspection: true,
      csrfPrevention: false, // Disable for development - enable in production with proper config
    }),
    TenantModule,
    GroupModule,
    UserModule,
    GroupUserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
