import { IsNumber, IsString, MinLength, MaxLength, IsPositive } from "class-validator";

export class CreateQuoteDto {
    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    amount: number;

    @IsString()
    @MinLength(5)
    @MaxLength(500)
    message: string;
}