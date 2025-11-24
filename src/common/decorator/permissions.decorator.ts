import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissionGroups: string[][]) =>
    SetMetadata(PERMISSIONS_KEY, permissionGroups);