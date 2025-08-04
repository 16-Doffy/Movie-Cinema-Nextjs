"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import { frontendChatbot, ChatMessage, ChatResponse } from '@/api/modules/frontend-chatbot';

export const useFrontendChatbot = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize session
  useEffect(() => {
    if (!sessionId) {
      const newSessionId = frontendChatbot.createSession();
      setSessionId(newSessionId);
    }
  }, [sessionId]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send message with hybrid approach
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content: content.trim(),
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    frontendChatbot.addMessage(sessionId, userMessage);

    setIsLoading(true);
    setIsTyping(true);

    try {
      // Process message with hybrid approach (pattern matching + AI fallback)
      const response = await frontendChatbot.processMessage(content.trim());
      
      // Simulate typing delay for AI responses
      if (response.isCustomQuestion) {
        await new Promise(resolve => setTimeout(resolve, 1500));
      } else {
        await new Promise(resolve => setTimeout(resolve, 800));
      }

      const botMessage: ChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        content: response.message,
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };

      setMessages(prev => [...prev, botMessage]);
      frontendChatbot.addMessage(sessionId, botMessage);

      // Add quick actions if available
      if (response.quickActions && response.quickActions.length > 0) {
        const quickActionMessage: ChatMessage = {
          id: `quick_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          content: response.quickActions.join(' | '),
          sender: 'bot',
          timestamp: new Date(),
          type: 'quick_action'
        };
        setMessages(prev => [...prev, quickActionMessage]);
        frontendChatbot.addMessage(sessionId, quickActionMessage);
      }

    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        content: "I'm sorry, I'm having trouble processing your request right now. Please try again.",
        sender: 'bot',
        timestamp: new Date(),
        type: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
      frontendChatbot.addMessage(sessionId, errorMessage);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  }, [sessionId, isLoading]);

  // Handle quick action clicks
  const handleQuickAction = useCallback((action: string) => {
    sendMessage(action);
  }, [sendMessage]);

  // Clear chat history
  const clearChat = useCallback(() => {
    setMessages([]);
    const newSessionId = frontendChatbot.createSession();
    setSessionId(newSessionId);
  }, []);

  // Get chat session
  const getSession = useCallback(() => {
    return frontendChatbot.getSession(sessionId);
  }, [sessionId]);

  return {
    messages,
    isLoading,
    isTyping,
    sendMessage,
    handleQuickAction,
    clearChat,
    getSession,
    messagesEndRef
  };
}; 