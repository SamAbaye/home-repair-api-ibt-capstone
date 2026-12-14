import {
    ArrayNotEmpty,
    IsArray,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateTechnicianProfileDto {
    @IsArray()
    @ArrayNotEmpty()
    @IsString({ each: true })
    skills!: string[];

    @IsString()
    @MinLength(1)
    @MaxLength(60)
    bio!: string;

    @IsString()
    @MinLength(1)
    @MaxLength(60)
    serviceArea!: string;
}


            
    
                