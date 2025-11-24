import { Injectable } from '@nestjs/common';
import { SortingOptions } from '../enums/listing.sortable.columns.enum';

@Injectable()
export class PaginationService {
    
    paginate(data: any, total: number, page: number, limit: number, baseUrl: string, extra?: any): any {
        const totalPages = Math.ceil(total / limit);
        return {
            success: true,
            data,
            pagination: {
                current_page: page,
                last_page: totalPages,
                per_page: limit,
                total,
                next_page_url: page < totalPages ? `${baseUrl}?page=${page + 1}&limit=${limit}` : null,
                prev_page_url: page > 1 ? `${baseUrl}?page=${page - 1}&limit=${limit}` : null,
                first_page_url: `${baseUrl}?page=1&limit=${limit}`,
                last_page_url: `${baseUrl}?page=${totalPages}&limit=${limit}`
            },
            ...extra
        };
    }
}