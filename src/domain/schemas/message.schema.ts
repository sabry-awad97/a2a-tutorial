import { z } from 'zod';

/**
 * Zod schemas for A2A message validation
 * Provides runtime type safety and validation
 */

// Base part schema
export const MessagePartSchema = z.object({
  kind: z.literal('text'),
  text: z.string().min(1, 'Message text cannot be empty').max(10000, 'Message text too long'),
});

// Message schema
export const MessageSchema = z.object({
  messageId: z.string().uuid('Invalid message ID format'),
  role: z.enum(['user', 'agent'], {
    errorMap: () => ({ message: 'Role must be either "user" or "agent"' })
  }),
  parts: z.array(MessagePartSchema).min(1, 'Message must have at least one part'),
  kind: z.literal('message'),
  contextId: z.string().uuid('Invalid context ID format').optional(),
});

// Message send parameters schema
export const MessageSendParamsSchema = z.object({
  message: MessageSchema,
});

// Request context schema (for A2A)
export const RequestContextSchema = z.object({
  contextId: z.string().uuid('Invalid context ID'),
  taskId: z.string().uuid('Invalid task ID').optional(),
  userMessage: z.object({
    messageId: z.string().uuid(),
    role: z.literal('user'),
    parts: z.array(MessagePartSchema),
    kind: z.literal('message'),
    contextId: z.string().uuid().optional(),
  }).optional(),
});

// AI service input validation
export const AIServiceInputSchema = z.object({
  userMessage: z.string()
    .min(1, 'User message cannot be empty')
    .max(5000, 'User message too long')
    .refine(
      (msg) => msg.trim().length > 0,
      'User message cannot be only whitespace'
    ),
});

// AI service response validation
export const AIServiceResponseSchema = z.object({
  response: z.string()
    .min(1, 'AI response cannot be empty')
    .max(10000, 'AI response too long'),
  metadata: z.object({
    model: z.string().optional(),
    tokensUsed: z.number().positive().optional(),
    processingTime: z.number().positive().optional(),
  }).optional(),
});

// Environment variables schema
export const EnvironmentSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1, 'Google AI API key is required'),
  PORT: z.string().regex(/^\d+$/, 'Port must be a number').optional().default('4001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
});

// Agent configuration schema
export const AgentConfigSchema = z.object({
  name: z.string().min(1, 'Agent name is required').max(100, 'Agent name too long'),
  description: z.string().min(1, 'Agent description is required').max(500, 'Description too long'),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'Version must follow semver format'),
  port: z.number().int().min(1000).max(65535, 'Port must be between 1000 and 65535'),
  maxTokens: z.number().int().min(1).max(2000).default(500),
  temperature: z.number().min(0).max(2).default(0.7),
});

// Export types inferred from schemas
export type MessagePart = z.infer<typeof MessagePartSchema>;
export type Message = z.infer<typeof MessageSchema>;
export type MessageSendParams = z.infer<typeof MessageSendParamsSchema>;
export type RequestContext = z.infer<typeof RequestContextSchema>;
export type AIServiceInput = z.infer<typeof AIServiceInputSchema>;
export type AIServiceResponse = z.infer<typeof AIServiceResponseSchema>;
export type Environment = z.infer<typeof EnvironmentSchema>;
export type AgentConfig = z.infer<typeof AgentConfigSchema>;
