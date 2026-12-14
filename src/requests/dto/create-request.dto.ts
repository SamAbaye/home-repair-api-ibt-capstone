import {
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateRepairRequestDto {
    @IsString()
    @MinLength(2)
    @MaxLength(60)
    title!: string;

    @IsString()
    @MinLength(10)
    @MaxLength(120)
    description!: string;

    @IsString()
    @MinLength(1)
    @MaxLength(60)
    category!: string;

    @IsString()
    @MinLength(1)
    @MaxLength(60)
    location!: string;


}