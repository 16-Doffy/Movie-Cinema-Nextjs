// Utility to suppress socket-related console errors
export const suppressSocketErrors = () => {
  if (typeof window === 'undefined') return;

  // Store original console methods
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;

  // Override console.error to suppress socket errors
  console.error = (...args: any[]) => {
    const message = args.join(' ');
    if (message.includes('No held seats found for this schedule') ||
        message.includes('Socket') ||
        message.includes('socket') ||
        message.includes('WebSocket')) {
      // Suppress socket errors silently or log as warning
      console.warn('Socket error suppressed:', message);
      return;
    }
    // Call original console.error for other errors
    originalConsoleError.apply(console, args);
  };

  // Override console.warn to suppress socket warnings
  console.warn = (...args: any[]) => {
    const message = args.join(' ');
    if (message.includes('No held seats found for this schedule') ||
        message.includes('Socket') ||
        message.includes('socket') ||
        message.includes('WebSocket')) {
      // Suppress socket warnings silently
      return;
    }
    // Call original console.warn for other warnings
    originalConsoleWarn.apply(console, args);
  };

  // Override global error handler to suppress socket errors
  const originalOnError = window.onerror;
  window.onerror = (message, source, lineno, colno, error) => {
    const errorMessage = String(message);
    if (errorMessage.includes('No held seats found for this schedule') ||
        errorMessage.includes('Socket') ||
        errorMessage.includes('socket') ||
        errorMessage.includes('WebSocket')) {
      // Suppress socket errors silently
      console.warn('Global socket error suppressed:', errorMessage);
      return true; // Prevent default error handling
    }
    // Call original error handler for other errors
    if (originalOnError) {
      return originalOnError(message, source, lineno, colno, error);
    }
    return false;
  };

  // Override unhandledrejection to suppress socket promise rejections
  const originalOnUnhandledRejection = window.onunhandledrejection;
  window.onunhandledrejection = function(event) {
    const reason = event.reason;
    const message = String(reason);
    if (message.includes('No held seats found for this schedule') ||
        message.includes('Socket') ||
        message.includes('socket') ||
        message.includes('WebSocket')) {
      // Suppress socket promise rejections silently
      console.warn('Socket promise rejection suppressed:', message);
      event.preventDefault(); // Prevent default handling
      return;
    }
    // Call original handler for other rejections
    if (originalOnUnhandledRejection) {
      originalOnUnhandledRejection.call(window, event);
    }
  };
};

// Initialize error suppression
if (typeof window !== 'undefined') {
  suppressSocketErrors();
} 