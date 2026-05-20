import OpenAI from 'openai';
import openai, { AI_CONFIG, SYSTEM_PROMPT } from '../config/openai.js';
import FAQ from '../models/FAQ.js';
import logger from '../utils/logger.js';
import { IMessage, IChatResponse } from '../types/index.js';

class AIService {
  private openai: OpenAI;

  constructor() {
    this.openai = openai;
  }

  /**
   * Check if OpenAI is configured and available
   */
  isAvailable(): boolean {
    return !!process.env.OPENAI_API_KEY;
  }

  /**
   * Process a chat message and generate AI response
   */
  async processMessage(
    message: string,
    conversationHistory: IMessage[] = []
  ): Promise<IChatResponse & { confidence: number }> {
    const startTime = Date.now();

    try {
      // Check if OpenAI is available
      if (!this.isAvailable()) {
        logger.warn('OpenAI API not configured, falling back to FAQ search');
        return this.fallbackResponse(message, 0);
      }

      // Search for relevant FAQs first
      const relevantFAQs = await this.searchFAQs(message);

      // Prepare messages for OpenAI
      const messages = this.prepareMessages(message, conversationHistory, relevantFAQs);

      // Call OpenAI API
      const completion = await this.openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages,
        max_tokens: AI_CONFIG.maxTokens,
        temperature: AI_CONFIG.temperature,
        top_p: AI_CONFIG.topP,
        frequency_penalty: AI_CONFIG.frequencyPenalty,
        presence_penalty: AI_CONFIG.presencePenalty,
      });

      const responseTime = Date.now() - startTime;
      const responseContent = completion.choices[0]?.message?.content || '';
      const tokensUsed = completion.usage?.total_tokens || 0;

      // Calculate confidence based on response quality
      const confidence = this.calculateConfidence(
        responseContent,
        relevantFAQs.length > 0
      );

      logger.info(`AI response generated in ${responseTime}ms`);

      return {
        message: responseContent,
        conversationId: '', // Will be set by controller
        messageId: '', // Will be set by controller
        confidence,
        metadata: {
          confidence,
          source: 'ai',
          tokensUsed,
          responseTime,
          relatedFAQs: relevantFAQs.map((faq) => faq._id),
        },
      };
    } catch (error) {
      logger.error('Error generating AI response:', error);
      return this.fallbackResponse(message, 0);
    }
  }

  /**
   * Stream AI response for real-time chat
   */
  async *streamMessage(
    message: string,
    conversationHistory: IMessage[] = []
  ): AsyncGenerator<{ content: string; done: boolean }> {
    try {
      if (!this.isAvailable()) {
        yield { content: this.getFallbackMessage(), done: true };
        return;
      }

      const relevantFAQs = await this.searchFAQs(message);
      const messages = this.prepareMessages(message, conversationHistory, relevantFAQs);

      const stream = await this.openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages,
        max_tokens: AI_CONFIG.maxTokens,
        temperature: AI_CONFIG.temperature,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        const done = chunk.choices[0]?.finish_reason === 'stop';
        yield { content, done };
      }
    } catch (error) {
      logger.error('Error streaming AI response:', error);
      yield { content: this.getFallbackMessage(), done: true };
    }
  }

  /**
   * Search FAQs for relevant information
   */
  async searchFAQs(query: string, limit: number = 3): Promise<any[]> {
    try {
      // Text search on FAQs
      const faqs = await FAQ.searchByText(query, limit);

      // Also do a simple keyword match for better coverage
      const keywords = query.toLowerCase().split(' ').filter(w => w.length > 3);
      const keywordFAQs = await FAQ.find({
        isActive: true,
        $or: [
          { tags: { $in: keywords } },
          { question: { $regex: keywords.join('|'), $options: 'i' } },
        ],
      }).limit(limit);

      // Merge and deduplicate
      const allFAQs = [...faqs, ...keywordFAQs];
      const seen = new Set();
      return allFAQs.filter((faq) => {
        if (seen.has(faq._id.toString())) return false;
        seen.add(faq._id.toString());
        return true;
      });
    } catch (error) {
      logger.error('Error searching FAQs:', error);
      return [];
    }
  }

  /**
   * Prepare messages array for OpenAI
   */
  private prepareMessages(
    userMessage: string,
    history: IMessage[],
    faqs: any[]
  ): OpenAI.Chat.ChatCompletionMessageParam[] {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];

    // Add relevant FAQ context if available
    if (faqs.length > 0) {
      const faqContext = faqs
        .map(
          (faq) =>
            `FAQ: ${faq.question}\nAnswer: ${faq.answer.substring(0, 300)}`
        )
        .join('\n\n');
      messages.push({
        role: 'system',
        content: `Relevant college information from knowledge base:\n\n${faqContext}`,
      });
    }

    // Add conversation history (limited to last 10 messages)
    const recentHistory = history.slice(-10);
    for (const msg of recentHistory) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    // Add current user message
    messages.push({ role: 'user', content: userMessage });

    return messages;
  }

  /**
   * Calculate confidence score based on response quality
   */
  private calculateConfidence(
    response: string,
    hasRelevantFAQs: boolean
  ): number {
    let score = 0.5; // Base score

    // Boost for having relevant FAQs
    if (hasRelevantFAQs) score += 0.2;

    // Boost for response length (not too short, not too long)
    const wordCount = response.split(' ').length;
    if (wordCount > 20 && wordCount < 500) score += 0.15;

    // Boost for containing key phrases
    const keyPhrases = [
      'SKIT',
      'Sri Krishna',
      'college',
      'admission',
      'department',
      'fee',
      'placement',
    ];
    const hasKeyPhrases = keyPhrases.some((phrase) =>
      response.toLowerCase().includes(phrase.toLowerCase())
    );
    if (hasKeyPhrases) score += 0.15;

    return Math.min(score, 1.0);
  }

  /**
   * Generate fallback response when AI is unavailable
   */
  private async fallbackResponse(
    message: string,
    responseTime: number
  ): Promise<IChatResponse & { confidence: number }> {
    const relevantFAQs = await this.searchFAQs(message);

    if (relevantFAQs.length > 0) {
      const bestMatch = relevantFAQs[0];
      return {
        message: bestMatch.answer,
        conversationId: '',
        messageId: '',
        confidence: 0.6,
        metadata: {
          confidence: 0.6,
          source: 'faq',
          tokensUsed: 0,
          responseTime,
          relatedFAQs: [bestMatch._id],
        },
      };
    }

    return {
      message: this.getFallbackMessage(),
      conversationId: '',
      messageId: '',
      confidence: 0.3,
      metadata: {
        confidence: 0.3,
        source: 'fallback',
        tokensUsed: 0,
        responseTime,
      },
    };
  }

  /**
   * Get fallback message for unknown queries
   */
  private getFallbackMessage(): string {
    return `I'm sorry, I don't have specific information about that query. 

Here are some ways I can help you:

📚 **Admissions**: Ask about admission process, eligibility, or application deadlines
💰 **Fees**: Inquire about tuition fees, hostel charges, or payment methods
🏫 **Departments**: Learn about our engineering and management programs
🎯 **Placements**: Get information about our training and placement cell
🏠 **Hostel**: Details about accommodation facilities
📝 **Exams**: Information about exams, schedules, and results

For immediate assistance, please contact:
📞 **Phone**: 080-2843-XXXX
📧 **Email**: info@skit.edu.in
🌐 **Website**: www.skit.edu.in`;
  }

  /**
   * Generate conversation title based on first message
   */
  async generateTitle(message: string): Promise<string> {
    try {
      if (!this.isAvailable()) {
        return message.substring(0, 50) + (message.length > 50 ? '...' : '');
      }

      const completion = await this.openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages: [
          {
            role: 'system',
            content:
              'Generate a short, concise title (3-6 words) for this conversation based on the user message. Just return the title, no quotes.',
          },
          { role: 'user', content: message },
        ],
        max_tokens: 20,
        temperature: 0.3,
      });

      return (
        completion.choices[0]?.message?.content?.trim() ||
        message.substring(0, 50)
      );
    } catch {
      return message.substring(0, 50) + (message.length > 50 ? '...' : '');
    }
  }
}

export default new AIService();
