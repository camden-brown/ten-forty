import { InputType, Field, ID } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsUUID, IsOptional, MaxLength } from 'class-validator';
import { GraphQLJSON } from 'graphql-scalars';

@InputType()
export class CreateGroupInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @Field(() => ID)
  @IsNotEmpty()
  @IsUUID()
  tenantId: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID()
  parentGroupId?: string | null;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  metadata?: Record<string, unknown>;
}

@InputType()
export class UpdateGroupInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID()
  parentGroupId?: string | null;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
