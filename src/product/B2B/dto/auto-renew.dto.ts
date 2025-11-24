import {IsNotEmpty, IsArray} from 'class-validator';

export class AutoRenewDto {
    @IsNotEmpty()
    @IsArray()
    ids: string;

    @IsNotEmpty()
    @IsNotEmpty()
    auto_renew: boolean;
}
