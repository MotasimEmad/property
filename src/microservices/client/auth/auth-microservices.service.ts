import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, Observable } from 'rxjs';

interface UserServiceGrpc {
    GetUserDetails(data: { userId: string }): Observable<{
        userId: string;
        firstName: string;
        lastName: string;
        email: string;
        type: string;
        error: string;
    }>;
}

@Injectable()
export class AuthMicroservicesService implements OnModuleInit {
    private userService: UserServiceGrpc;

    constructor(
        @Inject('AUTH_SERVICE') private readonly client: ClientGrpc,
    ) {}

    onModuleInit() {
        this.userService = this.client.getService<UserServiceGrpc>('AuthUserService');
    }

    async getUserDetails(userId: string) {
        try {
            const result = await lastValueFrom(this.userService.GetUserDetails({ userId }));
            console.log('Fetching User Details gRPC response:', result);
            return result;
        } catch (error) {
            console.error('Fetching User Details gRPC call failed:', error);
            throw error;
        }
    }
}
