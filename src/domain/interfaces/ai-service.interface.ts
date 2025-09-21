/**
 * Interface for AI services following the Dependency Inversion Principle
 */
export interface IAIService {
  /**
   * Generate AI response from user input
   */
  generateResponse(userMessage: string): Promise<string>;
}
