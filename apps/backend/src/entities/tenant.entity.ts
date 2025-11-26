import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Group } from './group.entity';
import { GroupUser } from './group-user.entity';

/**
 * Represents a tenant (root-level organization) in the multi-tenant system.
 *
 * A tenant is the top-level container that owns all groups and user assignments.
 *
 * @example
 * ```typescript
 * const tenant = await tenantService.create({
 *   name: 'My Organization',
 *   slug: 'my-organization',
 * });
 * ```
 */
@ObjectType()
@Entity('tenants')
export class Tenant {
  /** Unique identifier (UUID) for the tenant */
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Display name of the tenant */
  @Field()
  @Column({ length: 255 })
  name: string;

  /** URL-friendly unique identifier (lowercase, hyphens only) */
  @Field()
  @Column({ length: 255, unique: true })
  slug: string;

  /** All groups belonging to this tenant */
  @Field(() => [Group], { nullable: true })
  @OneToMany(() => Group, (group) => group.tenant)
  groups?: Group[];

  /** All user assignments within this tenant */
  @Field(() => [GroupUser], { nullable: true })
  @OneToMany(() => GroupUser, (groupUser) => groupUser.tenant)
  groupUsers?: GroupUser[];

  /** Timestamp when the tenant was created */
  @Field()
  @CreateDateColumn()
  createdAt: Date;

  /** Timestamp when the tenant was last updated */
  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
