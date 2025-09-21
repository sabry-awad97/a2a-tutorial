import type { RequestContext } from "@a2a-js/sdk/server";
import type { IMessageExtractor } from "../../domain/interfaces/message-extractor.interface.js";

/**
 * A2A message extractor implementation
 * Follows the Single Responsibility Principle for message extraction
 */
export class A2AMessageExtractor implements IMessageExtractor {
  extractMessage(requestContext: RequestContext): string | null {
    const context = requestContext as any;
    
    // Based on A2A SDK structure, message is in context.userMessage.parts
    if (context.userMessage?.parts && Array.isArray(context.userMessage.parts)) {
      const textPart = context.userMessage.parts.find((part: any) => part.kind === "text");
      if (textPart?.text && typeof textPart.text === 'string') {
        console.log("✅ Found message:", textPart.text);
        return textPart.text;
      }
    }
    
    // Fallback: Try other possible locations
    const possiblePaths = [
      context.message?.parts,
      context.request?.message?.parts,
      context.body?.message?.parts,
      context.data?.message?.parts,
      context.parts
    ];

    for (const parts of possiblePaths) {
      if (Array.isArray(parts)) {
        const textPart = parts.find((part: any) => part.kind === "text");
        if (textPart?.text && typeof textPart.text === 'string') {
          console.log("✅ Found message in fallback:", textPart.text);
          return textPart.text;
        }
      }
    }
    
    console.log("❌ No message text found");
    return null;
  }
}
