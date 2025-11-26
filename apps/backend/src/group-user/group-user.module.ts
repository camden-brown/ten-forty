import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GroupUser } from '../entities/group-user.entity';
import { GroupUserService } from './group-user.service';
import { GroupUserResolver } from './group-user.resolver';
import { UserModule } from '../user/user.module';
import { TenantModule } from '../tenant/tenant.module';
import { GroupModule } from '../group/group.module';

@Module({
  imports: [TypeOrmModule.forFeature([GroupUser]), UserModule, TenantModule, GroupModule],
  providers: [GroupUserService, GroupUserResolver],
  exports: [GroupUserService],
})
export class GroupUserModule {}
