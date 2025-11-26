import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { User } from '../entities/user.entity';
import { UserService } from './user.service';
import { CreateUserInput, UpdateUserInput } from './dto/user.input';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => [User], { name: 'users' })
  findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Query(() => User, { name: 'user', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string): Promise<User | null> {
    return this.userService.findOne(id);
  }

  @Query(() => User, { name: 'userByEmail', nullable: true })
  findByEmail(@Args('email') email: string): Promise<User | null> {
    return this.userService.findByEmail(email);
  }

  @Mutation(() => User)
  createUser(@Args('input') input: CreateUserInput): Promise<User> {
    return this.userService.create(input);
  }

  @Mutation(() => User, { nullable: true })
  updateUser(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateUserInput
  ): Promise<User | null> {
    return this.userService.update(id, input);
  }

  @Mutation(() => Boolean)
  removeUser(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.userService.remove(id);
  }
}
