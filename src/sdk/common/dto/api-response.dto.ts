import { Pagination } from "src/sdk/core/interfaces/pagination.interface";
import { Step } from "../../core/interfaces/container.interfaces";

export class ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: number;
  statusCode?: number;
  pagination?: Pagination;
  sort_by?: any;
  meta?: any;
  steps?: Step[];


  constructor(options: {
    success: boolean;
    data?: T;
    pagination?: Pagination;
    sort_by?: any;
    meta?: any;
    steps?: Step[];
    error?: string;
    message?: string;
    statusCode?: number;
  }) {
    this.success = options.success;
    this.data = options.data;
    this.pagination = options.pagination;
    this.sort_by = options.sort_by;
    this.meta = options.meta;
    this.steps = options.steps;
    this.error = options.error;
    this.message = options.message;
    this.statusCode = options.statusCode;
  }

  static success<T>(
    data: T,
    pagination: Pagination,
    steps: Step[],
    message: string = 'Operation successful',
  ): ApiResponse<T> {
    return new ApiResponse({
      success: true,
      data,
      pagination,
      steps,
      message,
    });
  }

  static error(
    error: string,
    statusCode: number = 400,
    message: string = 'Operation failed',
  ): ApiResponse<null> {
    return new ApiResponse({
      success: false,
      error,
      message,
      statusCode,
    });
  }
}
