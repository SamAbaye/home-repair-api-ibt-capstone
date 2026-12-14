import { IsString, MaxLength, MinLength } from 'class-validator';

export class RepairAdviceDto {
    @IsString()
    @MinLength(2)
    @MaxLength(60)
    category!: string;

    @IsString()
    @MinLength(10)
    @MaxLength(1000)
    description!: string;
}
