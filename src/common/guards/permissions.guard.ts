import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorator/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredGroups = this.reflector.get<string[][]>(
            PERMISSIONS_KEY,
            context.getHandler(),
        );

        if (!requiredGroups) return true;

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || (!user.permission && !user.role)) {
            throw new ForbiddenException('Missing user permissions or role');
        }

        const userPermissions = Array.isArray(user.permission) ? user.permission : [];
        const userRole = user.role;

        const hasAccess = requiredGroups.some(group => {
            // If group matches user's permissions
            const hasPermissionMatch = group.some(permission =>
                userPermissions.includes(permission),
            );
            // OR if group contains user's role
            const hasRoleMatch = group.includes(userRole);
            return hasPermissionMatch || hasRoleMatch;
        });

        if (!hasAccess) {
            throw new ForbiddenException('Access denied');
        }

        return true;
    }
}