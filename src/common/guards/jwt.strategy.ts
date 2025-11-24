import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { Injectable } from '@nestjs/common';
import { PUBLIC_KEY } from '../constants/keys';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: PUBLIC_KEY,
            algorithms: ['RS256'],
        });
    }

    async validate(payload: any) {
        return payload;
    }
}
