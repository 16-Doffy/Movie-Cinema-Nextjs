import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FrontendChatbotWidget } from '@/components/features/frontend-chatbot/FrontendChatbotWidget';
import { useFrontendChatbot } from '@/hooks/features/use-frontend-chatbot';

// Mock the hook
jest.mock('@/hooks/features/use-frontend-chatbot');

const mockUseFrontendChatbot = useFrontendChatbot as jest.MockedFunction<typeof useFrontendChatbot>;

describe('FrontendChatbotWidget', () => {
  const defaultMockReturn = {
    messages: [],
    isLoading: false,
    isTyping: false,
    sendMessage: jest.fn(),
    handleQuickAction: jest.fn(),
    clearChat: jest.fn(),
    getSession: jest.fn(),
    messagesEndRef: { current: null },
  };

  beforeEach(() => {
    mockUseFrontendChatbot.mockReturnValue(defaultMockReturn);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders chat toggle button when closed', () => {
    render(<FrontendChatbotWidget />);
    
    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('rounded-full');
  });

  it('opens chat when toggle button is clicked', () => {
    render(<FrontendChatbotWidget />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    // Chat should now be open
    expect(screen.getByText('Cinema Assistant')).toBeInTheDocument();
  });

  it('renders chat interface when open', () => {
    render(<FrontendChatbotWidget />);
    
    // Click to open chat
    fireEvent.click(screen.getByRole('button'));
    
    expect(screen.getByText('Cinema Assistant')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
  });

  it('displays user and bot messages', () => {
    const mockMessages = [
      {
        id: '1',
        content: 'Hello',
        sender: 'user' as const,
        timestamp: new Date(),
        type: 'text' as const,
      },
      {
        id: '2',
        content: 'Hi there! How can I help you?',
        sender: 'bot' as const,
        timestamp: new Date(),
        type: 'text' as const,
      },
    ];

    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      messages: mockMessages,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Hi there! How can I help you?')).toBeInTheDocument();
  });

  it('shows typing indicator when isTyping is true', () => {
    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      isTyping: true,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    // Check for typing animation dots
    const dots = document.querySelectorAll('.animate-bounce');
    expect(dots.length).toBeGreaterThan(0);
  });

  it('displays quick actions', () => {
    const mockMessages = [
      {
        id: '1',
        content: 'Find Movies | Check Schedule | Book Tickets',
        sender: 'bot' as const,
        timestamp: new Date(),
        type: 'quick_action' as const,
      },
    ];

    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      messages: mockMessages,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    expect(screen.getByText('Find Movies')).toBeInTheDocument();
    expect(screen.getByText('Check Schedule')).toBeInTheDocument();
    expect(screen.getByText('Book Tickets')).toBeInTheDocument();
  });

  it('sends message when form is submitted', async () => {
    const mockSendMessage = jest.fn();
    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      sendMessage: mockSendMessage,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    const input = screen.getByPlaceholderText('Type your message...');
    const sendButton = screen.getByRole('button', { name: /send/i });
    
    fireEvent.change(input, { target: { value: 'Test message' } });
    fireEvent.click(sendButton);
    
    await waitFor(() => {
      expect(mockSendMessage).toHaveBeenCalledWith('Test message');
    });
  });

  it('handles quick action clicks', () => {
    const mockHandleQuickAction = jest.fn();
    const mockMessages = [
      {
        id: '1',
        content: 'Find Movies | Check Schedule',
        sender: 'bot' as const,
        timestamp: new Date(),
        type: 'quick_action' as const,
      },
    ];

    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      messages: mockMessages,
      handleQuickAction: mockHandleQuickAction,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    const quickActionButton = screen.getByText('Find Movies');
    fireEvent.click(quickActionButton);
    
    expect(mockHandleQuickAction).toHaveBeenCalledWith('Find Movies');
  });

  it('disables input and buttons when loading', () => {
    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      isLoading: true,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    const input = screen.getByPlaceholderText('Type your message...');
    const sendButton = screen.getByRole('button', { name: /send/i });
    
    expect(input).toBeDisabled();
    expect(sendButton).toBeDisabled();
  });

  it('clears chat when clear button is clicked', () => {
    const mockClearChat = jest.fn();
    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      clearChat: mockClearChat,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    // Find and click the clear button (first X button)
    const clearButton = screen.getAllByRole('button')[1]; // Second button is clear
    fireEvent.click(clearButton);
    
    expect(mockClearChat).toHaveBeenCalled();
  });

  it('closes chat when close button is clicked', () => {
    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    // Find and click the close button (second X button)
    const closeButton = screen.getAllByRole('button')[2]; // Third button is close
    fireEvent.click(closeButton);
    
    // Chat should be closed
    expect(screen.queryByText('Cinema Assistant')).not.toBeInTheDocument();
  });

  it('shows welcome message when no messages exist', () => {
    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    expect(screen.getByText('Ask me anything about movies, schedules, or booking!')).toBeInTheDocument();
  });

  it('displays error messages with proper styling', () => {
    const mockMessages = [
      {
        id: '1',
        content: 'Something went wrong',
        sender: 'bot' as const,
        timestamp: new Date(),
        type: 'error' as const,
      },
    ];

    mockUseFrontendChatbot.mockReturnValue({
      ...defaultMockReturn,
      messages: mockMessages,
    });

    render(<FrontendChatbotWidget />);
    
    // Open chat
    fireEvent.click(screen.getByRole('button'));
    
    const errorMessage = screen.getByText('Something went wrong');
    expect(errorMessage).toBeInTheDocument();
    
    // Check if error styling is applied
    const errorContainer = errorMessage.closest('.bg-red-100');
    expect(errorContainer).toBeInTheDocument();
  });
}); 