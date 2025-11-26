import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { GroupUser } from '../entities/group-user.entity';

@Injectable()
export class GroupUserService {
  constructor(
    @InjectRepository(GroupUser)
    private readonly groupUserRepository: Repository<GroupUser>
  ) {}

  findAll(): Promise<GroupUser[]> {
    return this.groupUserRepository.find();
  }

  findOne(id: string): Promise<GroupUser | null> {
    return this.groupUserRepository.findOne({ where: { id } });
  }

  findByUser(userId: string): Promise<GroupUser[]> {
    return this.groupUserRepository.find({ where: { userId } });
  }

  findByTenant(tenantId: string): Promise<GroupUser[]> {
    return this.groupUserRepository.find({ where: { tenantId } });
  }

  findByGroup(groupId: string): Promise<GroupUser[]> {
    return this.groupUserRepository.find({ where: { groupId } });
  }

  findTenantLevelUsers(tenantId: string): Promise<GroupUser[]> {
    return this.groupUserRepository.find({
      where: { tenantId, groupId: IsNull() },
    });
  }

  findByUserAndTenant(userId: string, tenantId: string): Promise<GroupUser[]> {
    return this.groupUserRepository.find({ where: { userId, tenantId } });
  }

  create(data: Partial<GroupUser>): Promise<GroupUser> {
    const groupUser = this.groupUserRepository.create(data);
    return this.groupUserRepository.save(groupUser);
  }

  async update(id: string, data: Partial<GroupUser>): Promise<GroupUser | null> {
    await this.groupUserRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.groupUserRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
