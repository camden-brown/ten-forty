import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { Group } from '../entities/group.entity';
import { Tenant } from '../entities/tenant.entity';
import { GroupService } from './group.service';
import { TenantService } from '../tenant/tenant.service';
import { CreateGroupInput, UpdateGroupInput } from './dto/group.input';

@Resolver(() => Group)
export class GroupResolver {
  constructor(
    private readonly groupService: GroupService,
    private readonly tenantService: TenantService
  ) {}

  @Query(() => [Group], { name: 'groups' })
  findAll(
    @Args('tenantId', { type: () => ID, nullable: true }) tenantId?: string
  ): Promise<Group[]> {
    return this.groupService.findAll(tenantId);
  }

  @Query(() => Group, { name: 'group', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string): Promise<Group | null> {
    return this.groupService.findOne(id);
  }

  @Query(() => [Group], { name: 'rootGroups' })
  findRootGroups(@Args('tenantId', { type: () => ID }) tenantId: string): Promise<Group[]> {
    return this.groupService.findRootGroups(tenantId);
  }

  @Mutation(() => Group)
  createGroup(@Args('input') input: CreateGroupInput): Promise<Group> {
    return this.groupService.create(input);
  }

  @Mutation(() => Group, { nullable: true })
  updateGroup(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateGroupInput
  ): Promise<Group | null> {
    return this.groupService.update(id, input);
  }

  @Mutation(() => Boolean)
  removeGroup(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.groupService.remove(id);
  }

  @ResolveField(() => Tenant)
  async tenant(@Parent() group: Group): Promise<Tenant | null> {
    return this.tenantService.findOne(group.tenantId);
  }

  @ResolveField(() => Group, { nullable: true })
  async parentGroup(@Parent() group: Group): Promise<Group | null> {
    if (!group.parentGroupId) return null;
    return this.groupService.findOne(group.parentGroupId);
  }

  @ResolveField(() => [Group])
  async children(@Parent() group: Group): Promise<Group[]> {
    return this.groupService.findChildren(group.id);
  }
}
