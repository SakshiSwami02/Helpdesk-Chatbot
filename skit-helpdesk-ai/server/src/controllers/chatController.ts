import { Request, Response, NextFunction } from 'express';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import AIService from '../services/aiService.js';
import AnalyticsService from '../services/analyticsService.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';
import { IMessage } from '../types/index.js';

class ChatController {
  /**
   * Send a message and get AI response
   */
  sendMessage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { message, conversationId } = req.body;
    const { userId } = req.user!;

    let conversation;
    let isNewConversation = false;

    // Find or create conversation
    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        userId,
      });

      if (!conversation) {
        throw AppError.notFound('Conversation not found', 'CONVERSATION_NOT_FOUND');
      }
    } else {
      // Create new conversation with AI-generated title
      const title = await AIService.generateTitle(message);
      conversation = await Conversation.create({
        userId,
        title,
        isActive: true,
      });
      isNewConversation = true;
    }

    // Save user message
    const userMessage = await Message.create({
      conversationId: conversation._id.toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    // Get conversation history for context
    const history = await Message.findByConversation(conversation._id.toString());

    // Get AI response
    const aiResponse = await AIService.processMessage(message, history);

    // Save AI message
    const assistantMessage = await Message.create({
      conversationId: conversation._id.toString(),
      role: 'assistant',
      content: aiResponse.message,
      timestamp: new Date(),
      metadata: {
        confidence: aiResponse.metadata?.confidence,
        source: aiResponse.metadata?.source,
        tokensUsed: aiResponse.metadata?.tokensUsed,
        responseTime: aiResponse.metadata?.responseTime,
        isFallback: aiResponse.metadata?.source === 'fallback',
      },
    });

    // Update conversation timestamp
    await Conversation.updateTimestamp(conversation._id.toString());

    // Record analytics
    await AnalyticsService.recordChatInteraction(
      userId,
      this.detectCategory(message)
    );

    logger.info(`Chat message processed for user ${userId}, conversation ${conversation._id}`);

    res.json({
      success: true,
      data: {
        conversationId: conversation._id,
        isNewConversation,
        conversationTitle: conversation.title,
        userMessage: {
          id: userMessage._id,
          role: userMessage.role,
          content: userMessage.content,
          timestamp: userMessage.timestamp,
        },
        assistantMessage: {
          id: assistantMessage._id,
          role: assistantMessage.role,
          content: assistantMessage.content,
          timestamp: assistantMessage.timestamp,
          metadata: assistantMessage.metadata,
        },
        suggestedQuestions: this.generateSuggestedQuestions(aiResponse.message),
      },
    });
  });

  /**
   * Stream chat response
   */
  streamMessage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { message, conversationId } = req.body;
    const { userId } = req.user!;

    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let conversation;

    // Find or create conversation
    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        userId,
      });

      if (!conversation) {
        res.write(
          `data: ${JSON.stringify({ error: 'Conversation not found' })}\n\n`
        );
        res.end();
        return;
      }
    } else {
      const title = await AIService.generateTitle(message);
      conversation = await Conversation.create({
        userId,
        title,
        isActive: true,
      });
    }

    // Save user message
    await Message.create({
      conversationId: conversation._id.toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    // Get history
    const history = await Message.findByConversation(conversation._id.toString());

    // Stream AI response
    let fullResponse = '';
    const startTime = Date.now();

    try {
      for await (const chunk of AIService.streamMessage(message, history)) {
        fullResponse += chunk.content;
        res.write(
          `data: ${JSON.stringify({
            content: chunk.content,
            done: chunk.done,
          })}\n\n`
        );

        if (chunk.done) {
          break;
        }
      }

      // Save complete AI response
      const responseTime = Date.now() - startTime;
      await Message.create({
        conversationId: conversation._id.toString(),
        role: 'assistant',
        content: fullResponse,
        timestamp: new Date(),
        metadata: {
          source: 'ai',
          responseTime,
        },
      });

      // Send final metadata
      res.write(
        `data: ${JSON.stringify({
          done: true,
          conversationId: conversation._id,
          conversationTitle: conversation.title,
          suggestedQuestions: this.generateSuggestedQuestions(fullResponse),
        })}\n\n`
      );

      res.end();
    } catch (error) {
      logger.error('Error streaming message:', error);
      res.write(
        `data: ${JSON.stringify({
          error: 'Failed to generate response',
          done: true,
        })}\n\n`
      );
      res.end();
    }
  });

  /**
   * Get conversation history
   */
  getConversations = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.user!;
    const { page = 1, limit = 20 } = req.query;

    const conversations = await Conversation.findByUser(userId, {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    });

    // Get message counts for each conversation
    const conversationsWithCount = await Promise.all(
      conversations.map(async (conv) => {
        const messageCount = await Message.countDocuments({
          conversationId: conv._id.toString(),
        });
        return {
          ...conv,
          messageCount,
        };
      })
    );

    res.json({
      success: true,
      data: {
        conversations: conversationsWithCount,
      },
    });
  });

  /**
   * Get single conversation with messages
   */
  getConversation = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { userId } = req.user!;

    const conversation = await Conversation.findOne({
      _id: id,
      userId,
    });

    if (!conversation) {
      throw AppError.notFound('Conversation not found', 'CONVERSATION_NOT_FOUND');
    }

    const messages = await Message.findByConversation(id);

    res.json({
      success: true,
      data: {
        conversation: {
          ...conversation,
          messages,
        },
      },
    });
  });

  /**
   * Delete conversation
   */
  deleteConversation = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { userId } = req.user!;

    const conversation = await Conversation.findOne({
      _id: id,
      userId,
    });

    if (!conversation) {
      throw AppError.notFound('Conversation not found', 'CONVERSATION_NOT_FOUND');
    }

    // Soft delete - archive the conversation
    await conversation.archive();

    logger.info(`Conversation ${id} archived by user ${userId}`);

    res.json({
      success: true,
      message: 'Conversation deleted successfully',
    });
  });

  /**
   * Update conversation title
   */
  updateConversationTitle = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { title } = req.body;
    const { userId } = req.user!;

    const conversation = await Conversation.findOne({
      _id: id,
      userId,
    });

    if (!conversation) {
      throw AppError.notFound('Conversation not found', 'CONVERSATION_NOT_FOUND');
    }

    await conversation.updateTitle(title);

    res.json({
      success: true,
      message: 'Conversation title updated successfully',
      data: { title },
    });
  });

  /**
   * Detect category from message content
   */
  private detectCategory(message: string): string {
    const lowerMessage = message.toLowerCase();
    const categories: Record<string, string[]> = {
      admissions: ['admission', 'apply', 'application', 'enroll', 'join'],
      fees: ['fee', 'payment', 'tuition', 'cost', 'scholarship', 'money'],
      timetable: ['schedule', 'timetable', 'class', 'timing', 'lecture'],
      hostel: ['hostel', 'accommodation', 'room', 'stay', 'living'],
      placements: ['placement', 'job', 'company', 'recruitment', 'interview'],
      exams: ['exam', 'test', 'result', 'marks', 'grade', 'internal'],
      departments: ['department', 'branch', 'cse', 'ise', 'ece', 'course'],
      contact: ['contact', 'phone', 'email', 'address', 'reach'],
      facilities: ['facility', 'library', 'lab', 'sports', 'canteen', 'wifi'],
    };

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some((keyword) => lowerMessage.includes(keyword))) {
        return category;
      }
    }

    return 'general';
  }

  /**
   * Generate suggested follow-up questions
   */
  private generateSuggestedQuestions(response: string): string[] {
    const suggestions = [
      'Tell me more about admissions',
      'What are the hostel facilities?',
      'How is the placement record?',
      'What courses are available?',
      'Tell me about the fee structure',
      'How can I contact the college?',
    ];

    // Return 3 random suggestions
    return suggestions.sort(() => 0.5 - Math.random()).slice(0, 3);
  }
}

export default new ChatController();
