import { z } from 'zod';
import type { IValidator, ValidationResult, ValidationIssue } from '../../domain/interfaces/validator.interface.js';
import { ValidationError } from '../../domain/interfaces/validator.interface.js';

/**
 * Zod-based validator implementation
 * Follows the Dependency Inversion Principle by implementing IValidator
 */
export class ZodValidator<T> implements IValidator<T> {
  constructor(private readonly schema: z.ZodSchema<T>) {}

  validate(data: unknown): T {
    try {
      return this.schema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const issues: ValidationIssue[] = error.issues.map(issue => ({
          path: issue.path,
          message: issue.message,
          code: issue.code,
        }));
        
        throw new ValidationError(
          `Validation failed: ${issues.map(i => i.message).join(', ')}`,
          issues
        );
      }
      throw error;
    }
  }

  safeParse(data: unknown): ValidationResult<T> {
    const result = this.schema.safeParse(data);
    
    if (result.success) {
      return { success: true, data: result.data };
    } else {
      const issues: ValidationIssue[] = result.error.issues.map(issue => ({
        path: issue.path,
        message: issue.message,
        code: issue.code,
      }));
      
      return {
        success: false,
        error: new ValidationError(
          `Validation failed: ${issues.map(i => i.message).join(', ')}`,
          issues
        ),
      };
    }
  }
}

/**
 * Factory function to create Zod validators
 */
export function createZodValidator<T>(schema: z.ZodSchema<T>): IValidator<T> {
  return new ZodValidator(schema);
}
