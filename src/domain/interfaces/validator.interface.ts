import type { z } from 'zod';

/**
 * Generic validator interface following SOLID principles
 * Enables dependency injection of validation logic
 */
export interface IValidator<T> {
  /**
   * Validate data against schema
   * @param data - Data to validate
   * @returns Validated data or throws validation error
   */
  validate(data: unknown): T;

  /**
   * Safe validation that returns result object
   * @param data - Data to validate
   * @returns Success/error result
   */
  safeParse(data: unknown): ValidationResult<T>;
}

/**
 * Validation result type
 */
export type ValidationResult<T> = 
  | { success: true; data: T }
  | { success: false; error: ValidationError };

/**
 * Custom validation error
 */
export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly issues: ValidationIssue[]
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Individual validation issue
 */
export interface ValidationIssue {
  path: (string | number)[];
  message: string;
  code: string;
}
