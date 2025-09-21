import {
  EnvironmentSchema,
  type Environment,
} from "../../domain/schemas/message.schema.js";
import { createZodValidator } from "../validation/zod-validator.js";

/**
 * Environment configuration with Zod validation
 * Ensures all required environment variables are present and valid
 */
class EnvironmentConfig {
  private static instance: EnvironmentConfig;
  private readonly config: Environment;
  private readonly validator = createZodValidator(EnvironmentSchema);

  private constructor() {
    this.config = this.loadAndValidateEnvironment();
  }

  public static getInstance(): EnvironmentConfig {
    if (!EnvironmentConfig.instance) {
      EnvironmentConfig.instance = new EnvironmentConfig();
    }
    return EnvironmentConfig.instance;
  }

  private loadAndValidateEnvironment(): Environment {
    const env = {
      GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      PORT: process.env.PORT,
      NODE_ENV: process.env.NODE_ENV,
    };

    try {
      return this.validator.validate(env) as Environment;
    } catch (error) {
      console.error("❌ Environment validation failed:");
      console.error(error instanceof Error ? error.message : "Unknown error");
      console.log("\n💡 Required environment variables:");
      console.log("  GOOGLE_GENERATIVE_AI_API_KEY - Your Google AI API key");
      console.log("  PORT (optional) - Server port (default: 4001)");
      console.log("  NODE_ENV (optional) - Environment (default: development)");
      console.log("\n🔗 Get API key: https://aistudio.google.com/app/apikey");
      process.exit(1);
    }
  }

  public get googleAIApiKey(): string {
    return this.config.GOOGLE_GENERATIVE_AI_API_KEY;
  }

  public get port(): number {
    return parseInt(this.config.PORT, 10);
  }

  public get nodeEnv(): string {
    return this.config.NODE_ENV;
  }

  public get isDevelopment(): boolean {
    return this.config.NODE_ENV === "development";
  }

  public get isProduction(): boolean {
    return this.config.NODE_ENV === "production";
  }

  public get isTest(): boolean {
    return this.config.NODE_ENV === "test";
  }
}

// Export singleton instance
export const environmentConfig = EnvironmentConfig.getInstance();
