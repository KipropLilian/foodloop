import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt only uses the first 72 bytes
  password: string;

  // Donors are food businesses. Account verification is a planned v2 step, so for v1 the role is chosen here.
  @IsOptional()
  @IsIn(['DONOR', 'RESIDENT'])
  role?: 'DONOR' | 'RESIDENT';
}
