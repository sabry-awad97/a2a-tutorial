import { z } from 'zod';

/**
 * Simple environment configuration with proper TypeScript support
 */

// Define the schema for environment variables
const envSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1, 'Google AI API key is required'),
  PORT: z.string().regex(/^\d+$/, 'Port must be a number').optional().default('4001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
});

// Parse and validate environment variables
function validateEnvironment() {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    console.error('❌ Environment validation failed:');
    result.error.issues.forEach(issue => {
      console.error(`  ${issue.path.join('.')}: ${issue.message}`);
    });
    console.log('\n💡 Required environment variables:');
    console.log('  GOOGLE_GENERATIVE_AI_API_KEY - Your Google AI API key');
    console.log('  PORT (optional) - Server port (default: 4001)');
    console.log('  NODE_ENV (optional) - Environment (default: development)');
    console.log('\n🔗 Get API key: https://aistudio.google.com/app/apikey');
    process.exit(1);
  }
  
  return result.data;
}

// Export validated environment config
export const env = validateEnvironment();

// Type-safe getters
export const environmentConfig = {
  get googleAIApiKey(): string {
    return env.GOOGLE_GENERATIVE_AI_API_KEY;
  },
  
  get port(): number {
    return parseInt(env.PORT, 10);
  },
  
  get nodeEnv(): string {
    return env.NODE_ENV;
  },
  
  get isDevelopment(): boolean {
    return env.NODE_ENV === 'development';
  },
  
  get isProduction(): boolean {
    return env.NODE_ENV === 'production';
  },
  
  get isTest(): boolean {
    return env.NODE_ENV === 'test';
  },
} as const;
