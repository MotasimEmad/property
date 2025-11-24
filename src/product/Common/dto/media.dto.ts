import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class MediaDto {
    @IsOptional()
    @IsNumber()
    id: number;

    @IsNotEmpty()
    @IsString()
    url: string;

    @IsNotEmpty()
    @IsString()
    thumbnail_url: string;

    @IsNotEmpty()
    @IsNumber()
    position: number;
}


export class DocumentDto {
    @IsOptional()
    @IsNumber()
    id: number;

    @IsOptional()
    @IsString()
    type: string;

    @IsOptional()
    data: {
        key: string;
        url: string;
        file_name: string;
    };
}