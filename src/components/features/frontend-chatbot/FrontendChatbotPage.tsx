"use client";

import React, { useState, useRef, useEffect } from "react";
import { useFrontendChatbot } from "@/hooks/features/use-frontend-chatbot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MessageCircle,
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

export const FrontendChatbotPage: React.FC = () => {
  const {
    messages,
    isLoading,
    isTyping,
    sendMessage,
    handleQuickAction,
    clearChat,
    messagesEndRef,
  } = useFrontendChatbot();

  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Auto-send greeting when page loads
  useEffect(() => {
    if (messages.length === 0) {
      sendMessage("Hello");
    }
  }, [messages.length, sendMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue("");
    await sendMessage(message);
  };

  const handleQuickActionClick = (action: string) => {
    handleQuickAction(action);
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderMessage = (message: any) => {
    const isUser = message.sender === "user";
    const isQuickAction = message.type === "quick_action";
    const isError = message.type === "error";

    if (isQuickAction) {
      const actions = message.content.split(" | ");
      return (
        <div className="flex flex-wrap gap-2 mt-3">
          {actions.map((action: string, index: number) => (
            <Button
              key={index}
              variant="outline"
              onClick={() => handleQuickActionClick(action)}
              className="text-sm"
            >
              {action}
            </Button>
          ))}
        </div>
      );
    }

    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
        <div
          className={`flex items-start gap-3 max-w-[70%] ${
            isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <div
            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              isUser ? "bg-blue-500" : "bg-green-500"
            }`}
          >
            {isUser ? (
              <User className="w-5 h-5 text-white" />
            ) : (
              <Bot className="w-5 h-5 text-white" />
            )}
          </div>
          <div
            className={`rounded-lg px-4 py-3 ${
              isUser
                ? "bg-blue-500 text-white"
                : isError
                ? "bg-red-100 text-red-800 border border-red-200"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            <p className="text-base whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
            <p
              className={`text-xs mt-2 ${
                isUser ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {formatTime(message.timestamp)}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const quickActions = [
    "Find Movies",
    "Check Schedule",
    "Book Tickets",
    "Food & Drinks",
    "Promotions",
    "Help",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Cinema Assistant
                </h1>
                <p className="text-gray-600">Your AI-powered cinema helper</p>
              </div>
              <Sparkles className="w-5 h-5 text-yellow-500" />
            </div>
          </div>
          <Button
            variant="outline"
            onClick={clearChat}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {quickActions.map((action) => (
                    <Button
                      key={action}
                      variant="outline"
                      onClick={() => handleQuickActionClick(action)}
                      className="w-full justify-start"
                      disabled={isLoading}
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {action}
                    </Button>
                  ))}
                </div>

                <hr className="my-4" />

                <div className="text-sm text-gray-600">
                  <h4 className="font-medium mb-2">What I can help with:</h4>
                  <ul className="space-y-1">
                    <li>• Movie information and recommendations</li>
                    <li>• Show schedules and times</li>
                    <li>• Booking and ticketing</li>
                    <li>• Food and concessions</li>
                    <li>• Promotions and discounts</li>
                    <li>• General cinema questions</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="bg-blue-500 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  Chat with Cinema Assistant
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6">
                  {messages.length === 0 && !isLoading && (
                    <div className="text-center text-gray-500 py-12">
                      <Bot className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-lg font-medium mb-2">
                        Welcome to Cinema Assistant!
                      </h3>
                      <p className="text-sm">
                        Ask me anything about movies, schedules, or booking.
                      </p>
                    </div>
                  )}

                  {messages.map((message) => (
                    <div key={message.id}>{renderMessage(message)}</div>
                  ))}

                  {/* Typing Indicator */}
                  {isTyping && (
                    <div className="flex justify-start mb-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div className="bg-gray-100 rounded-lg px-4 py-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0.1s" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0.2s" }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-6 border-t bg-gray-50">
                  <form onSubmit={handleSubmit} className="flex gap-3">
                    <Input
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Type your message here..."
                      disabled={isLoading}
                      className="flex-1 text-base"
                    />
                    <Button
                      type="submit"
                      disabled={!inputValue.trim() || isLoading}
                      size="lg"
                      className="px-6"
                    >
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Send className="w-5 h-5" />
                      )}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
