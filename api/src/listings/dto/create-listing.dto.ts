import { IsDateString, IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateListingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  description: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  totalPortions: number;

  @IsDateString()
  pickupStart: string;

  @IsDateString()
  pickupEnd: string;
}
