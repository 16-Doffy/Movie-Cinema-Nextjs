import { useState, useCallback } from 'react';

export interface ChatMessage {
  id: string;
  content: string;
  isBot: boolean;
  role: 'user' | 'assistant';
  timestamp: Date;
  suggestions?: string[];
}

interface ChatbotState {
  messages: ChatMessage[];
  isLoading: boolean;
  isTyping: boolean;
  isOpen: boolean;
  error: string | null;
}

export function useChatbot() {
  const [state, setState] = useState<ChatbotState>({
    messages: [],
    isLoading: false,
    isTyping: false,
    isOpen: false,
    error: null,
  });

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content,
      isBot: false,
      role: 'user',
      timestamp: new Date(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: `I received your message: "${content}". How can I help you with your cinema booking?`,
        isBot: true,
        role: 'assistant',
        timestamp: new Date(),
        suggestions: ['Show movie times', 'Book tickets', 'Cancel booking'],
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, botMessage],
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to send message. Please try again.',
      }));
    }
  }, []);

  const toggleChat = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpen: !prev.isOpen,
    }));
  }, []);

  const closeSession = useCallback(() => {
    setState({
      messages: [],
      isLoading: false,
      isTyping: false,
      isOpen: false,
      error: null,
    });
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({
      ...prev,
      error: null,
    }));
  }, []);

  const startNewSession = useCallback(() => {
    setState({
      messages: [],
      isLoading: false,
      isTyping: false,
      isOpen: true,
      error: null,
    });
  }, []);

  const sendQuickMessage = useCallback(async (content: string) => {
    await sendMessage(content);
  }, [sendMessage]);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    isTyping: state.isTyping,
    isOpen: state.isOpen,
    error: state.error,
    sendMessage,
    toggleChat,
    closeSession,
    clearError,
    startNewSession,
    sendQuickMessage,
  };
}
