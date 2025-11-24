export interface StandardResponse<T> {
  success: boolean;
  data: any;
}

export function successResponse<T>(data): StandardResponse<T> {
  return {
    success: true,
    data
  };
}