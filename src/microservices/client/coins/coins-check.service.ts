import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, Observable } from 'rxjs';

interface UserServiceGrpc {
    GetBalance(data: { userId: string }): Observable<{
        total_amount: number;
        used_coins: number;
        remaining_coins: number;
    }>;

    DetectionCoins(data: { userId: string, coins: number }): Observable<{
        coins_status: string;
    }>;

    LogCoins(data: { type: string, product_id: string, user_id: string, coins: number }): Observable<{
        success: string;
        message: string;
    }>;
}

@Injectable()
export class CoinsCheckService implements OnModuleInit {
    private userService: UserServiceGrpc;

    constructor(
        @Inject('COIN_SERVICE') private readonly client: ClientGrpc,
    ) {}

    onModuleInit() {
        this.userService = this.client.getService<UserServiceGrpc>('CoinService');
    }

    async getUserBalance(userId: string) {
        try {
            const result = await lastValueFrom(this.userService.GetBalance({ userId }));
            console.log('Fetching User Balance gRPC response:', result);
            return result;
        } catch (error) {
            console.error('Fetching User Balance gRPC call failed:', error);
            throw error;
        }
    }

    async detectionCoins(userId: string, coins: number) {
        try {
            const result = await lastValueFrom(this.userService.DetectionCoins({ userId, coins }));
            console.log('Fetching User Detection Coins gRPC response:', result);
            return result;
        } catch (error) {
            console.error('Fetching User Detection Coins gRPC call failed:', error);
            throw error;
        }
    }

    async logCoins(type: string, product_id: string, user_id: string, coins: number) {
        try {
            const result = await lastValueFrom(this.userService.LogCoins({ type, product_id, user_id, coins }));
            console.log('Fetching User Detection Coins gRPC response:', result);
            return result;
        } catch (error) {
            console.error('Fetching User Detection Coins gRPC call failed:', error);
            throw error;
        }
    }
}
