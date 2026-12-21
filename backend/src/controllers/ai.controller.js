import mongoose from 'mongoose';
import { AiConversation } from '../models/AiConversation.js';
import { aiService } from '../services/aiService.js';
import { recordAuditLog } from '../services/audit.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

async function loadOrCreateConversation(userId, conversationId, titleSeed, language) {
  if (conversationId) {
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      throw new ApiError(400, 'Invalid conversation ID format', 'INVALID_ID');
    }
    const existing = await AiConversation.findOne({ _id: conversationId, user_id: userId });
    if (!existing) {
      throw new ApiError(404, 'Conversation not found', 'CONVERSATION_NOT_FOUND');
    }
    return existing;
  }

  return AiConversation.create({
    user_id: userId,
    title: titleSeed.slice(0, 80) || 'New Legal Inquiry',
    language: language || 'en',
    messages: [],
  });
}

export const aiController = {
  async status(_req, res, next) {
    try {
      const health = await aiService.getHealth();
      return sendSuccess(res, 200, 'AI microservice status fetched', health);
    } catch (err) {
      return next(err);
    }
  },

  async listConversations(req, res, next) {
    try {
      const list = await AiConversation.find({ user_id: String(req.user._id) })
        .sort({ updated_at: -1 })
        .limit(30);
      return sendSuccess(
        res,
        200,
        'AI conversations fetched',
        list.map((c) => c.toJSON()),
      );
    } catch (err) {
      return next(err);
    }
  },

  async deleteConversation(req, res, next) {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw new ApiError(400, 'Invalid conversation ID format', 'INVALID_ID');
      }
      const deleted = await AiConversation.findOneAndDelete({
        _id: req.params.id,
        user_id: String(req.user._id),
      });
      if (!deleted) {
        throw new ApiError(404, 'Conversation not found', 'CONVERSATION_NOT_FOUND');
      }
      return sendSuccess(res, 200, 'Conversation deleted', { deleted: true, id: req.params.id });
    } catch (err) {
      return next(err);
    }
  },

  async chat(req, res, next) {
    try {
      const userId = String(req.user._id);
      const { message, language, conversation_id: conversationId, case_context: caseContext } = req.body;
      const conversation = await loadOrCreateConversation(userId, conversationId, message, language);

      const recentHistory = conversation.messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const aiResult = await aiService.chat(
        {
          message,
          language,
          history: recentHistory,
          case_context: caseContext,
        },
        userId,
      );

      conversation.language = language;
      if (conversation.messages.length === 0) {
        conversation.title = message.slice(0, 80);
      }
      conversation.messages.push(
        { role: 'user', content: message },
        {
          role: 'assistant',
          content: aiResult.response,
          citations: aiResult.citations || [],
          disclaimer: aiResult.disclaimer,
          uncertain: Boolean(aiResult.uncertain),
        },
      );
      await conversation.save();

      return sendSuccess(res, 200, 'AI response generated', {
        ...aiResult,
        conversation_id: String(conversation._id),
      });
    } catch (err) {
      return next(err);
    }
  },

  async streamChat(req, res, next) {
    try {
      const userId = String(req.user._id);
      const { message, language, conversation_id: conversationId, case_context: caseContext } = req.body;
      const conversation = await loadOrCreateConversation(userId, conversationId, message, language);
      const recentHistory = conversation.messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const upstream = await aiService.openChatStream(
        {
          message,
          language,
          history: recentHistory,
          case_context: caseContext,
        },
        userId,
      );

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const convId = String(conversation._id);
      res.write(`data: ${JSON.stringify({ type: 'conversation', conversation_id: convId })}\n\n`);

      const decoder = new TextDecoder();
      let buffer = '';
      let finalAnswer = '';
      let finalCitations = [];
      let finalDisclaimer = '';

      const reader = upstream.body?.getReader();
      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const textChunk = decoder.decode(value, { stream: true });
          res.write(textChunk);

          buffer += textChunk;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const raw = line.slice(5).trim();
            if (!raw) continue;
            try {
              const evt = JSON.parse(raw);
              if (evt.type === 'delta' && evt.content) {
                finalAnswer += evt.content;
              } else if (evt.type === 'done') {
                finalAnswer = evt.response || finalAnswer;
                finalCitations = evt.citations || finalCitations;
                finalDisclaimer = evt.disclaimer || finalDisclaimer;
              }
            } catch {
              // ignore non-json SSE keepalive lines
            }
          }
        }
      }

      if (finalAnswer.trim()) {
        conversation.language = language;
        if (conversation.messages.length === 0) {
          conversation.title = message.slice(0, 80);
        }
        conversation.messages.push(
          { role: 'user', content: message },
          {
            role: 'assistant',
            content: finalAnswer.trim(),
            citations: finalCitations,
            disclaimer: finalDisclaimer,
          },
        );
        await conversation.save();
      }

      res.end();
    } catch (err) {
      if (!res.headersSent) {
        return next(err);
      }
      res.write(`data: ${JSON.stringify({ type: 'error', message: err.message || 'Streaming failed' })}\n\n`);
      res.end();
    }
  },

  async analyzeDocument(req, res, next) {
    try {
      if (!req.file) {
        throw new ApiError(400, 'Please upload a PDF, DOCX, or TXT document for analysis', 'MISSING_FILE');
      }
      const language = ['en', 'hi', 'ta'].includes(req.body?.language) ? req.body.language : 'en';
      const analysis = await aiService.analyzeDocument(
        {
          buffer: req.file.buffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          language,
        },
        String(req.user._id),
      );

      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'AI_DOCUMENT_ANALYZED',
        resourceType: 'ai_document',
        ip: req.ip,
      });

      return sendSuccess(res, 200, 'Document analyzed successfully', analysis);
    } catch (err) {
      return next(err);
    }
  },

  async summarizeDocument(req, res, next) {
    try {
      const summary = await aiService.summarizeDocument(req.body, String(req.user._id));
      return sendSuccess(res, 200, 'Document summarized successfully', summary);
    } catch (err) {
      return next(err);
    }
  },

  async generateDocument(req, res, next) {
    try {
      const draft = await aiService.generateDocument(req.body, String(req.user._id));
      await recordAuditLog({
        actorId: String(req.user._id),
        actorRole: req.user.role,
        action: 'AI_DOCUMENT_GENERATED',
        resourceType: 'ai_document',
        ip: req.ip,
      });
      return sendSuccess(res, 200, 'Draft generated successfully', draft);
    } catch (err) {
      return next(err);
    }
  },

  async translateText(req, res, next) {
    try {
      const result = await aiService.translateText(req.body, String(req.user._id));
      return sendSuccess(res, 200, 'Text translated successfully', result);
    } catch (err) {
      return next(err);
    }
  },

  async legalSearch(req, res, next) {
    try {
      const result = await aiService.legalSearch(req.body, String(req.user._id));
      return sendSuccess(res, 200, 'Legal search completed', result);
    } catch (err) {
      return next(err);
    }
  },
};
