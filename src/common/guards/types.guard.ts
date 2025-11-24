import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TYPES_KEY } from '../decorator/types.decorator';

@Injectable()
export class TypesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredTypes = this.reflector.get<string[]>(TYPES_KEY, context.getHandler()) ||
            this.reflector.get<string[]>(TYPES_KEY, context.getClass());

        if (!requiredTypes) return true;

        const request = context.switchToHttp().getRequest();
        const user = request.user; // populated by JwtStrategy

        if (!user || !user.type) throw new ForbiddenException('No type assigned');
        return requiredTypes.includes(user.type);
    }
}
