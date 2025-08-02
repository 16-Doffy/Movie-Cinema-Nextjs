"use client";

import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class SocketErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
    
    // Override console.error to suppress socket errors
    const originalConsoleError = console.error;
    console.error = (...args: any[]) => {
      const message = args.join(' ');
      if (message.includes('No held seats found for this schedule') ||
          message.includes('Socket') ||
          message.includes('socket')) {
        // Suppress socket errors silently
        console.warn('Socket error suppressed:', message);
        return;
      }
      // Call original console.error for other errors
      originalConsoleError.apply(console, args);
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Only catch socket-related errors
    if (error.message.includes('No held seats found for this schedule') ||
        error.message.includes('Socket') ||
        error.message.includes('socket')) {
      return { hasError: true };
    }
    // Re-throw other errors
    throw error;
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log socket errors silently
    if (error.message.includes('No held seats found for this schedule') ||
        error.message.includes('Socket') ||
        error.message.includes('socket')) {
      console.warn('Socket error caught by boundary:', error.message);
      return;
    }
    
    // Log other errors normally
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Return null to suppress the error UI for socket errors
      return null;
    }

    return this.props.children;
  }
} 