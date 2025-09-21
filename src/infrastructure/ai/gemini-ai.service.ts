import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import type { IAIService } from '../../domain/interfaces/ai-service.interface.js';
import type { IValidator } from '../../domain/interfaces/validator.interface.js';
import { createZodValidator } from '../validation/zod-validator.js';
import { 
  AIServiceInputSchema, 
  AIServiceResponseSchema,
  type AIServiceInput,
  type AIServiceResponse,
  type AgentConfig 
} from '../../domain/schemas/message.schema.js';
import { environmentConfig } from '../config/environment-simple.js';

/**
 * Google Gemini AI service implementation with Zod validation
 * Follows the Dependency Inversion Principle by implementing IAIService
 * Includes comprehensive input/output validation for production safety
 */
export class GeminiAIService implements IAIService {
  private readonly model = google('gemini-1.5-flash');
  private readonly inputValidator: IValidator<AIServiceInput>;
  private readonly outputValidator: IValidator<AIServiceResponse>;
  private readonly config: Pick<AgentConfig, 'maxTokens' | 'temperature'>;

  constructor(config?: Partial<Pick<AgentConfig, 'maxTokens' | 'temperature'>>) {
    this.inputValidator = createZodValidator(AIServiceInputSchema);
    this.outputValidator = createZodValidator(AIServiceResponseSchema);
    this.config = {
      maxTokens: config?.maxTokens ?? 500,
      temperature: config?.temperature ?? 0.7,
    };

    // Validate API key is available
    if (!environmentConfig.googleAIApiKey) {
      throw new Error('Google AI API key not configured');
    }
  }

  async generateResponse(userMessage: string): Promise<string> {
    const startTime = Date.now();

    try {
      // Validate input
      const validatedInput = this.inputValidator.validate({ userMessage });
      
      console.log(`🧠 Generating AI response for: "${validatedInput.userMessage.substring(0, 50)}..."`);

      const { text, usage } = await generateText({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt()
          },
          {
            role: 'user',
            content: validatedInput.userMessage
          }
        ],
        maxOutputTokens: this.config.maxTokens,
        temperature: this.config.temperature,
      });

      const processingTime = Date.now() - startTime;
      const response = text || "I apologize, but I couldn't generate a response to your message.";

      // Validate output
      const validatedOutput = this.outputValidator.validate({
        response,
        metadata: {
          model: 'gemini-1.5-flash',
          tokensUsed: usage?.totalTokens,
          processingTime,
        }
      });

      if (environmentConfig.isDevelopment) {
        console.log(`✅ AI response generated in ${processingTime}ms (${usage?.totalTokens || 'unknown'} tokens)`);
      }

      return validatedOutput.response;

    } catch (error) {
      console.error("❌ AI Generation Error:", error);
      
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new Error(`AI service validation failed: ${error.message}`);
      }
      
      // Handle specific AI service errors
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          throw new Error('Invalid or missing Google AI API key');
        }
        if (error.message.includes('quota')) {
          throw new Error('Google AI API quota exceeded');
        }
        if (error.message.includes('rate limit')) {
          throw new Error('Google AI API rate limit exceeded');
        }
      }
      
      throw new Error(`Failed to generate AI response: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getSystemPrompt(): string {
    return `You are a helpful AI assistant agent operating within the A2A (Agent2Agent) protocol.

Key guidelines:
- Be concise but informative in your responses
- Provide accurate, helpful information
- Maintain a professional and polite tone
- If you're unsure about something, acknowledge it
- For technical questions, provide practical examples when appropriate
- Keep responses under ${this.config.maxTokens} tokens

You can help with:
- Answering questions on various topics
- Explaining concepts and technologies
- Analyzing text and providing insights
- Providing guidance and recommendations
- Code-related questions and best practices

Always strive to be helpful while being honest about your limitations.`;
  }

  /**
   * Get current configuration
   */
  public getConfig(): Pick<AgentConfig, 'maxTokens' | 'temperature'> {
    return { ...this.config };
  }

  /**
   * Update configuration (for testing or runtime adjustments)
   */
  public updateConfig(newConfig: Partial<Pick<AgentConfig, 'maxTokens' | 'temperature'>>): void {
    Object.assign(this.config, newConfig);
  }
}
