import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, MaxLength, Matches } from 'class-validator';

@InputType()
export class CreateTenantInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug: string;
}

@InputType()
export class UpdateTenantInput {
  @Field({ nullable: true })
  @IsString()
  @MaxLength(255)
  name?: string;

  @Field({ nullable: true })
  @IsString()
  @MaxLength(255)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug?: string;
}
