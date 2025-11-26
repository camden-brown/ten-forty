import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { GroupUser } from './group-user.entity';

/**
 * Represents a user account in the system.
 *
 * Users are global entities that can be assigned to multiple tenants
 * and groups through the GroupUser join table. A single user can belong
 * to multiple organizations with different roles in each.
 *
 * @example
 * ```typescript
 * const user = await userService.create({
 *   email: 'user@example.com',
 *   firstName: 'First',
 *   lastName: 'Last',
 * });
 * ```
 */
@ObjectType()
@Entity('users')
export class User {
  /** Unique identifier (UUID) for the user */
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** User's email address (unique across system) */
  @Field()
  @Column({ length: 255, unique: true })
  email: string;

  /** User's first name */
  @Field()
  @Column({ length: 255 })
  firstName: string;

  /** User's last name */
  @Field()
  @Column({ length: 255 })
  lastName: string;

  /** All tenant/group assignments for this user */
  @Field(() => [GroupUser], { nullable: true })
  @OneToMany(() => GroupUser, (groupUser) => groupUser.user)
  groupUsers?: GroupUser[];

  /** Timestamp when the user was created */
  @Field()
  @CreateDateColumn()
  createdAt: Date;

  /** Timestamp when the user was last updated */
  @Field()
  @UpdateDateColumn()
  updatedAt: Date;

  /**
   * User's full display name (computed from firstName + lastName).
   */
  @Field()
  get name(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}
