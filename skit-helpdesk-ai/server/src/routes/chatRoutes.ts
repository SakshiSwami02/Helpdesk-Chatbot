import { Router } from 'express';
import { chatController } from '../controllers/index.js';
import {
  authenticate,
  chatLimiter,
} from '../middleware/index.js';
import {
  createValidator,
  validateChatMessage,
} from '../middleware/index.js';

const router = Router();

/**
 * @route   POST /api/chat/message
 * @desc    Send a message and get AI response
 * @access  Private
 */
router.post(
  '/message',
  authenticate,
  chatLimiter,
  createValidator(validateChatMessage),
  chatController.sendMessage
);

/**
 * @route   POST /api/chat/stream
 * @desc    Send a message and stream AI response
 * @access  Private
 */
router.post(
  '/stream',
  authenticate,
  chatLimiter,
  createValidator(validateChatMessage),
  chatController.streamMessage
);

/**
 * @route   GET /api/chat/conversations
 * @desc    Get all conversations for current user
 * @access  Private
 */
router.get('/conversations', authenticate, chatController.getConversations);

/**
 * @route   GET /api/chat/conversations/:id
 * @desc    Get a specific conversation with messages
 * @access  Private
 */
router.get('/conversations/:id', authenticate, chatController.getConversation);

/**
 * @route   DELETE /api/chat/conversations/:id
 * @desc    Delete/archive a conversation
 * @access  Private
 */
router.delete('/conversations/:id', authenticate, chatController.deleteConversation);

/**
 * @route   PATCH /api/chat/conversations/:id/title
 * @desc    Update conversation title
 * @access  Private
 */
router.patch(
  '/conversations/:id/title',
  authenticate,
  chatController.updateConversationTitle
);

export default router;
