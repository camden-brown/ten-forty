import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Tenant } from './tenant.entity';
import { Group } from './group.entity';
import { User } from './user.entity';

/**
 * Represents a user's assignment to a tenant and optionally a specific group.
 *
 * This is the join table that links users to tenants/groups with roles.
 * Key behaviors:
 * - `groupId: null` means the user belongs to the tenant but not a specific group
 * - A user can have multiple GroupUser records for the same tenant (different groups)
 * - Each record has a role defining the user's permissions in that context
 *
 * @example
 * ```typescript
 * // Assign user to tenant only (no specific group)
 * await groupUserService.create({
 *   userId: user.id,
 *   tenantId: tenant.id,
 *   groupId: null,
 * });
 *
 * // Assign user to a specific group
 * await groupUserService.create({
 *   userId: user.id,
 *   tenantId: tenant.id,
 *   groupId: group.id,
 * });
 * ```
 */
@ObjectType()
@Entity('group_users')
@Unique(['userId', 'tenantId', 'groupId'])
export class GroupUser {
  /** Unique identifier (UUID) for this assignment */
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Foreign key to the assigned user */
  @Field(() => ID)
  @Column('uuid')
  userId: string;

  /** The assigned user */
  @Field(() => User)
  @ManyToOne(() => User, (user) => user.groupUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  /** Foreign key to the tenant */
  @Field(() => ID)
  @Column('uuid')
  tenantId: string;

  /** The tenant this assignment belongs to */
  @Field(() => Tenant)
  @ManyToOne(() => Tenant, (tenant) => tenant.groupUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  /**
   * Foreign key to the specific group.
   * Null indicates the user belongs to the tenant but not a specific group.
   */
  @Field(() => ID, { nullable: true })
  @Column('uuid', { nullable: true })
  groupId: string | null;

  /** The specific group (null if tenant-level assignment) */
  @Field(() => Group, { nullable: true })
  @ManyToOne(() => Group, (group) => group.groupUsers, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'groupId' })
  group: Group | null;

  /** Timestamp when this assignment was created */
  @Field()
  @CreateDateColumn()
  createdAt: Date;

  /** Timestamp when this assignment was last updated */
  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
