import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-scalars';
import { Tenant } from './tenant.entity';
import { GroupUser } from './group-user.entity';

/**
 * Represents a hierarchical group within a tenant.
 *
 * Groups can be nested to any depth using the `parentGroupId` relationship,
 * allowing for flexible organizational structures like:
 * - Regions → Chapters → Teams
 * - Departments → Teams → Squads
 * - Divisions → Units → Cells
 *
 * @example
 * ```typescript
 * // Create a root-level group (no parent)
 * const region = await groupService.create({
 *   name: 'Region A',
 *   tenantId: tenant.id,
 *   parentGroupId: null,
 * });
 *
 * // Create a nested group
 * const chapter = await groupService.create({
 *   name: 'Chapter 1',
 *   tenantId: tenant.id,
 *   parentGroupId: region.id,
 * });
 * ```
 */
@ObjectType()
@Entity('groups')
export class Group {
  /** Unique identifier (UUID) for the group */
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Display name of the group */
  @Field()
  @Column({ length: 255 })
  name: string;

  /** Foreign key to the owning tenant */
  @Field(() => ID)
  @Column('uuid')
  tenantId: string;

  /** The tenant this group belongs to */
  @Field(() => Tenant)
  @ManyToOne(() => Tenant, (tenant) => tenant.groups, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  /**
   * Foreign key to the parent group.
   * Null indicates this is a root-level group directly under the tenant.
   */
  @Field(() => ID, { nullable: true })
  @Column('uuid', { nullable: true })
  parentGroupId: string | null;

  /** The parent group (null if root-level) */
  @Field(() => Group, { nullable: true })
  @ManyToOne(() => Group, (group) => group.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parentGroupId' })
  parentGroup: Group | null;

  /** Child groups nested under this group */
  @Field(() => [Group], { nullable: true })
  @OneToMany(() => Group, (group) => group.parentGroup)
  children?: Group[];

  /** User assignments to this specific group */
  @Field(() => [GroupUser], { nullable: true })
  @OneToMany(() => GroupUser, (groupUser) => groupUser.group)
  groupUsers?: GroupUser[];

  /** Timestamp when the group was created */
  @Field()
  @CreateDateColumn()
  createdAt: Date;

  /** Timestamp when the group was last updated */
  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
