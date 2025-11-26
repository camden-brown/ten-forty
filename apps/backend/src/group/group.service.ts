import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Group } from '../entities/group.entity';

@Injectable()
export class GroupService {
  constructor(
    @InjectRepository(Group)
    private readonly groupRepository: Repository<Group>
  ) {}

  findAll(tenantId?: string): Promise<Group[]> {
    const where = tenantId ? { tenantId } : {};
    return this.groupRepository.find({ where });
  }

  findOne(id: string): Promise<Group | null> {
    return this.groupRepository.findOne({ where: { id } });
  }

  findByTenant(tenantId: string): Promise<Group[]> {
    return this.groupRepository.find({ where: { tenantId } });
  }

  findRootGroups(tenantId: string): Promise<Group[]> {
    return this.groupRepository.find({
      where: { tenantId, parentGroupId: IsNull() },
    });
  }

  findChildren(parentGroupId: string): Promise<Group[]> {
    return this.groupRepository.find({ where: { parentGroupId } });
  }

  create(data: Partial<Group>): Promise<Group> {
    const group = this.groupRepository.create(data);
    return this.groupRepository.save(group);
  }

  async update(id: string, data: Partial<Group>): Promise<Group | null> {
    await this.groupRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.groupRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
