import {IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString} from "class-validator";

export class SaveSearchDto{
    @IsOptional()
    @IsString()
    title: string;

    @IsNotEmpty()
    @IsString()
    path: string;

    @IsNotEmpty()
    @IsBoolean()
    notify_email: boolean;

    @IsNotEmpty()
    @IsObject()
    filters: Record<string, string>;
}