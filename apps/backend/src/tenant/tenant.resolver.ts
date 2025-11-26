import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { Tenant } from '../entities/tenant.entity';
import { TenantService } from './tenant.service';
import { CreateTenantInput, UpdateTenantInput } from './dto/tenant.input';

@Resolver(() => Tenant)
export class TenantResolver {
  constructor(private readonly tenantService: TenantService) {}

  @Query(() => [Tenant], { name: 'tenants' })
  findAll(): Promise<Tenant[]> {
    return this.tenantService.findAll();
  }

  @Query(() => Tenant, { name: 'tenant', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string): Promise<Tenant | null> {
    return this.tenantService.findOne(id);
  }

  @Query(() => Tenant, { name: 'tenantBySlug', nullable: true })
  findBySlug(@Args('slug') slug: string): Promise<Tenant | null> {
    return this.tenantService.findBySlug(slug);
  }

  @Mutation(() => Tenant)
  createTenant(@Args('input') input: CreateTenantInput): Promise<Tenant> {
    return this.tenantService.create(input);
  }

  @Mutation(() => Tenant, { nullable: true })
  updateTenant(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateTenantInput
  ): Promise<Tenant | null> {
    return this.tenantService.update(id, input);
  }

  @Mutation(() => Boolean)
  removeTenant(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.tenantService.remove(id);
  }
}
