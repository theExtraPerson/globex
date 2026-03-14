import { AxiosError } from 'axios';

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, string[]>;
  field?: string;
}

export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorService = {
  /**
   * Parse Axios error into standardized ApiError
   */
  parseApiError(error: unknown): ApiError {
    if (error instanceof AxiosError) {
      const statusCode = error.response?.status || 500;
      const data = error.response?.data;

      // Handle different error response formats
      if (data) {
        // NestJS validation errors
        if (data.message && Array.isArray(data.message)) {
          return {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            statusCode,
            details: { errors: data.message },
          };
        }

        // Standard error response
        return {
          message: data.message || data.error || 'An unexpected error occurred',
          code: data.code || this.getErrorCode(statusCode),
          statusCode,
          details: data.details,
          field: data.field,
        };
      }

      // Network errors
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return {
          message: 'Request timed out. Please try again.',
          code: 'TIMEOUT_ERROR',
          statusCode: 408,
        };
      }

      if (!error.response) {
        return {
          message: 'Network error. Please check your connection.',
          code: 'NETWORK_ERROR',
          statusCode: 0,
        };
      }
    }

    // Handle standard Error objects
    if (error instanceof Error) {
      return {
        message: error.message || 'An unexpected error occurred',
        code: 'UNKNOWN_ERROR',
        statusCode: 500,
      };
    }

    // Fallback for unknown error types
    return {
      message: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      statusCode: 500,
    };
  },

  /**
   * Get error code based on HTTP status
   */
  getErrorCode(statusCode: number): string {
    const codes: Record<number, string> = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      422: 'VALIDATION_ERROR',
      429: 'RATE_LIMITED',
      500: 'INTERNAL_ERROR',
      502: 'BAD_GATEWAY',
      503: 'SERVICE_UNAVAILABLE',
    };
    return codes[statusCode] || 'UNKNOWN_ERROR';
  },

  /**
   * Get user-friendly error message
   */
  getUserMessage(error: ApiError): string {
    const messages: Record<string, string> = {
      UNAUTHORIZED: 'Please sign in to continue.',
      FORBIDDEN: 'You do not have permission to perform this action.',
      NOT_FOUND: 'The requested resource was not found.',
      VALIDATION_ERROR: 'Please check your input and try again.',
      RATE_LIMITED: 'Too many requests. Please wait a moment.',
      INTERNAL_ERROR: 'Something went wrong on our end. Please try again later.',
      NETWORK_ERROR: 'Connection failed. Please check your internet connection.',
      TIMEOUT_ERROR: 'The request took too long. Please try again.',
    };

    return messages[error.code] || error.message;
  },

  /**
   * Log error to monitoring service (Sentry, etc.)
   */
  logError(error: unknown, context?: Record<string, any>): void {
    // In production, send to Sentry or similar
    if (import.meta.env.PROD) {
      // TODO: Integrate with Sentry
      // Sentry.captureException(error, { extra: context });
    }

    // Always log to console in development
    if (import.meta.env.DEV) {
      console.error('[ErrorService]', error, context);
    }
  },
};
