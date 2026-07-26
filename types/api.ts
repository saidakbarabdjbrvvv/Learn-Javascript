/**
 * API response type definitions
 * Validates: Requirements 9.4
 */

/** Muvaffaqiyatli API javob formati */
export interface ApiResponse<T> {
  success: true;
  data: T;
}

/** Xato API javob formati */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string; // foydalanuvchiga ko'rsatiladigan xabar
  };
}

/** API javob union turi */
export type ApiResult<T> = ApiResponse<T> | ApiErrorResponse;
