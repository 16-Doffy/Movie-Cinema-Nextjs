"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useChatbot } from '@/hooks/features/use-chatbot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  Send, 
  Bot, 
  User, 
  Loader2,
  RefreshCw,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface ChatbotPageProps {
  className?: string;
}

export const ChatbotPage: React.FC<ChatbotPageProps> = ({ className }) => {
  const {
    messages,
    isLoading,
    isTyping,
    error,
    sendMessage,
    startNewSession,
    closeSession,
    clearError,
    sendQuickMessage,
  } = useChatbot();

  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-focus input
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue('');
    await sendMessage(message);
  };

  const handleQuickMessage = async (message: string) => {
    await sendQuickMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleNewChat = async () => {
    await closeSession();
    await startNewSession();
  };

  const quickMessages = [
    'Show me movies',
    'Check schedules',
    'View promotions',
    'Booking help',
    'Food & beverages',
    'Payment methods',
  ];

  return (
    <div className={cn('min-h-screen bg-gradient-to-br from-background via-background to-muted/20', className)}>
      {/* Header */}
      <div className="bg-background border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm">Back to Home</span>
              </Link>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center gap-2">
                <Bot className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">TixCiné AI Assistant</h1>
              </div>
            </div>
            <Button
              onClick={handleNewChat}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              New Chat
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
          {/* Sidebar */}
          <div className="hidden lg:block">
            <Card className="p-4 h-full">
              <h3 className="font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {quickMessages.map((message) => (
                  <button
                    key={message}
                    onClick={() => handleQuickMessage(message)}
                    className="w-full text-left text-sm bg-muted hover:bg-muted/80 rounded-lg px-3 py-2 transition-colors"
                  >
                    {message}
                  </button>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-border">
                <h4 className="font-semibold mb-3">What I can help with:</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Movie information and schedules</li>
                  <li>• Ticket booking assistance</li>
                  <li>• Promotions and discounts</li>
                  <li>• Food & beverage options</li>
                  <li>• Payment methods</li>
                  <li>• General inquiries</li>
                </ul>
              </div>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <Card className="h-full flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 && !isLoading && (
                  <div className="text-center text-muted-foreground py-12">
                    <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                    <h2 className="text-xl font-semibold mb-2">Welcome to TixCiné!</h2>
                    <p className="text-sm mb-6">I'm your AI assistant, here to help you with anything related to movies, bookings, and more.</p>
                    
                    {/* Mobile Quick Messages */}
                    <div className="lg:hidden grid grid-cols-2 gap-2 max-w-sm mx-auto">
                      {quickMessages.slice(0, 4).map((message) => (
                        <button
                          key={message}
                          onClick={() => handleQuickMessage(message)}
                          className="text-xs bg-muted hover:bg-muted/80 rounded-lg px-3 py-2 transition-colors text-left"
                        >
                          {message}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'flex gap-4',
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {message.role === 'assistant' && (
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-5 w-5 text-primary" />
                      </div>
                    )}
                    
                    <div
                      className={cn(
                        'max-w-[70%] rounded-2xl px-6 py-4',
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted border border-border'
                      )}
                    >
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</div>
                      
                      {/* Suggestions */}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="mt-4 space-y-2">
                          {message.suggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => handleQuickMessage(suggestion)}
                              className="block w-full text-left text-xs bg-background hover:bg-muted/80 rounded-lg px-3 py-2 transition-colors"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {message.role === 'user' && (
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex gap-4 justify-start">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div className="bg-muted border border-border rounded-2xl px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="flex gap-4 justify-start">
                    <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-destructive" />
                    </div>
                    <div className="bg-destructive/10 border border-destructive/20 rounded-2xl px-6 py-4">
                      <p className="text-sm text-destructive">{error}</p>
                      <button
                        onClick={clearError}
                        className="text-xs text-destructive/70 hover:text-destructive mt-2"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-6 border-t border-border bg-background">
                <form onSubmit={handleSendMessage} className="flex gap-4">
                  <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message here..."
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <Button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    className="px-6"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}; 