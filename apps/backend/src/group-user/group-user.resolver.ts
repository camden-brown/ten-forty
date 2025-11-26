import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { GroupUser } from '../entities/group-user.entity';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';
import { Group } from '../entities/group.entity';
import { GroupUserService } from './group-user.service';
import { UserService } from '../user/user.service';
import { TenantService } from '../tenant/tenant.service';
import { GroupService } from '../group/group.service';
import { CreateGroupUserInput, UpdateGroupUserInput } from './dto/group-user.input';

@Resolver(() => GroupUser)
export class GroupUserResolver {
  constructor(
    private readonly groupUserService: GroupUserService,
    private readonly userService: UserService,
    private readonly tenantService: TenantService,
    private readonly groupService: GroupService
  ) {}

  @Query(() => [GroupUser], { name: 'groupUsers' })
  findAll(): Promise<GroupUser[]> {
    return this.groupUserService.findAll();
  }

  @Query(() => GroupUser, { name: 'groupUser', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string): Promise<GroupUser | null> {
    return this.groupUserService.findOne(id);
  }

  @Query(() => [GroupUser], { name: 'groupUsersByUser' })
  findByUser(@Args('userId', { type: () => ID }) userId: string): Promise<GroupUser[]> {
    return this.groupUserService.findByUser(userId);
  }

  @Query(() => [GroupUser], { name: 'groupUsersByTenant' })
  findByTenant(@Args('tenantId', { type: () => ID }) tenantId: string): Promise<GroupUser[]> {
    return this.groupUserService.findByTenant(tenantId);
  }

  @Query(() => [GroupUser], { name: 'groupUsersByGroup' })
  findByGroup(@Args('groupId', { type: () => ID }) groupId: string): Promise<GroupUser[]> {
    return this.groupUserService.findByGroup(groupId);
  }

  @Query(() => [GroupUser], { name: 'tenantLevelUsers' })
  findTenantLevelUsers(
    @Args('tenantId', { type: () => ID }) tenantId: string
  ): Promise<GroupUser[]> {
    return this.groupUserService.findTenantLevelUsers(tenantId);
  }

  @Mutation(() => GroupUser)
  createGroupUser(@Args('input') input: CreateGroupUserInput): Promise<GroupUser> {
    return this.groupUserService.create(input);
  }

  @Mutation(() => GroupUser, { nullable: true })
  updateGroupUser(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateGroupUserInput
  ): Promise<GroupUser | null> {
    return this.groupUserService.update(id, input);
  }

  @Mutation(() => Boolean)
  removeGroupUser(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.groupUserService.remove(id);
  }

  @ResolveField(() => User)
  async user(@Parent() groupUser: GroupUser): Promise<User | null> {
    return this.userService.findOne(groupUser.userId);
  }

  @ResolveField(() => Tenant)
  async tenant(@Parent() groupUser: GroupUser): Promise<Tenant | null> {
    return this.tenantService.findOne(groupUser.tenantId);
  }

  @ResolveField(() => Group, { nullable: true })
  async group(@Parent() groupUser: GroupUser): Promise<Group | null> {
    if (!groupUser.groupId) return null;
    return this.groupService.findOne(groupUser.groupId);
  }
}
