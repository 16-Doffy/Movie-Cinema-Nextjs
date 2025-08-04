import { buildUrl, fetcher, handleApiError } from "../utils";
import { movieApi } from "./movies";
import { schedulesApi } from "./schedules";
import { promotionsApi } from "./promotions";
import { productsApi } from "./products";

// Types
export interface ChatMessage {
  id: string;
  content: string;
  sender: "user" | "bot";
  timestamp: Date;
  type?: "text" | "quick_action" | "error";
}

export interface ChatResponse {
  message: string;
  quickActions?: string[];
  data?: any;
  confidence: number;
  isCustomQuestion?: boolean;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  createdAt: Date;
  lastActivity: Date;
}

// Intent patterns for common queries (fast pattern matching)
const INTENT_PATTERNS = {
  movie_search:
    /(?:find|search|show|what|which|tell me about|looking for|want to watch|recommend).*(?:movie|film)/i,
  schedule_inquiry:
    /(?:when|schedule|time|showtime|playing|available|what time|what day).*(?:movie|film|cinema|theater)/i,
  booking_inquiry:
    /(?:book|reserve|ticket|buy|purchase|seat|booking|reservation)/i,
  promotion_inquiry:
    /(?:promotion|discount|deal|offer|special|price|cost|cheap|save)/i,
  product_inquiry: /(?:food|drink|snack|concession|product|menu|eat|buy)/i,
  greeting:
    /^(?:hi|hello|hey|good morning|good afternoon|good evening|sup|yo)/i,
  farewell: /^(?:bye|goodbye|see you|thanks|thank you|thx|exit|quit)/i,
  help: /(?:help|support|assist|what can you do|how to use|guide)/i,
};

// Entity extraction patterns
const ENTITY_PATTERNS = {
  movie_name: /(?:movie|film)\s+(?:called\s+)?["']?([^"']+)["']?/i,
  date: /(?:on|at|this|next|tomorrow|today)\s+(\w+\s+\d+|\d+\/\d+|\d+-\d+)/i,
  time: /(?:at|around|about)\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i,
  genre: /(?:genre|type|kind)\s+(?:of\s+)?(\w+)/i,
  actor: /(?:starring|actor|actress|with)\s+(\w+)/i,
};

// AI Service Configuration
const AI_SERVICE_CONFIG = {
  // Using a free AI service - you can replace with OpenAI, Claude, etc.
  endpoint: "https://api.openai.com/v1/chat/completions", // Example endpoint
  model: "gpt-3.5-turbo",
  maxTokens: 150,
  temperature: 0.7,
};

// Context for AI service
const CINEMA_CONTEXT = `
You are a helpful AI assistant for a movie theater/cinema. You can help with:
- Movie information and recommendations
- Show schedules and times
- Booking and ticketing
- Food and concessions
- General cinema questions

Keep responses concise, friendly, and helpful. If you don't know specific details about movies or schedules, suggest the user ask about available movies or check the schedule.
`;

export class FrontendChatbot {
  private sessions: Map<string, ChatSession> = new Map();

  // Session management
  createSession(): string {
    const sessionId = `session_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    this.sessions.set(sessionId, {
      id: sessionId,
      messages: [],
      createdAt: new Date(),
      lastActivity: new Date(),
    });
    return sessionId;
  }

  getSession(sessionId: string): ChatSession | undefined {
    return this.sessions.get(sessionId);
  }

  addMessage(sessionId: string, message: ChatMessage): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.messages.push(message);
      session.lastActivity = new Date();
    }
  }

  // Intent recognition with confidence scoring
  private recognizeIntent(message: string): {
    intent: string;
    confidence: number;
    entities: Record<string, any>;
  } {
    const entities: Record<string, any> = {};

    // Extract entities
    for (const [entityType, pattern] of Object.entries(ENTITY_PATTERNS)) {
      const match = message.match(pattern);
      if (match) {
        entities[entityType] = match[1];
      }
    }

    // Check patterns and calculate confidence
    let bestIntent = "unknown";
    let bestConfidence = 0;

    for (const [intent, pattern] of Object.entries(INTENT_PATTERNS)) {
      if (pattern.test(message)) {
        const confidence = this.calculateConfidence(message, pattern, entities);
        if (confidence > bestConfidence) {
          bestConfidence = confidence;
          bestIntent = intent;
        }
      }
    }

    return { intent: bestIntent, confidence: bestConfidence, entities };
  }

  private calculateConfidence(
    message: string,
    pattern: RegExp,
    entities: Record<string, any>
  ): number {
    let confidence = 0.5; // Base confidence

    // Pattern match bonus
    if (pattern.test(message)) {
      confidence += 0.3;
    }

    // Entity presence bonus
    if (Object.keys(entities).length > 0) {
      confidence += 0.2;
    }

    // Message length bonus (more specific questions)
    if (message.length > 20) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }

  // AI Service Integration
  private async callAIService(
    userMessage: string,
    context: string = ""
  ): Promise<string> {
    try {
      // For demo purposes, using a mock AI response
      // In production, replace this with actual AI service call

      // Simulate AI processing delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock AI responses based on message content
      const responses = [
        "I'd be happy to help you with that! Could you provide more specific details about what you're looking for?",
        "That's an interesting question about our cinema services. Let me help you find the information you need.",
        "I understand you're asking about our movie theater. Here's what I can tell you based on your question.",
        "Thanks for your inquiry! I'd be glad to assist you with cinema-related information.",
        "I can help you with that! Our cinema offers various services and I'm here to guide you.",
      ];

      // Simple keyword-based response selection
      const keywords = userMessage.toLowerCase();
      if (keywords.includes("movie") || keywords.includes("film")) {
        return "I can help you find information about movies! You can ask me about specific movies, show times, or get recommendations. What would you like to know?";
      } else if (keywords.includes("time") || keywords.includes("schedule")) {
        return "I can help you check movie schedules and show times. Would you like to see what's playing today or on a specific date?";
      } else if (keywords.includes("book") || keywords.includes("ticket")) {
        return "I can help you with booking information! You can book tickets through our website or ask me about available seats and pricing.";
      } else if (keywords.includes("food") || keywords.includes("drink")) {
        return "We have a great selection of snacks and beverages! You can order food and drinks at our concession stand or through our mobile ordering system.";
      } else {
        return responses[Math.floor(Math.random() * responses.length)];
      }
    } catch (error) {
      console.error("AI service error:", error);
      return "I'm having trouble processing your request right now. Please try asking about movies, schedules, booking, or our services.";
    }
  }

  // Pattern-based handlers (fast responses)
  private async handleMovieSearch(
    entities: Record<string, any>
  ): Promise<ChatResponse> {
    try {
      const movies = await movieApi.getAllMovies();

      if (entities.movie_name) {
        const movie = movies.find((m) =>
          m.name.toLowerCase().includes(entities.movie_name.toLowerCase())
        );
        if (movie) {
          return {
            message: `I found "${movie.name}"! ${
              movie.content || "This movie is currently available."
            }`,
            quickActions: ["Check Schedule", "Book Tickets", "More Movies"],
            data: movie,
            confidence: 0.9,
          };
        }
      }

      const movieList = movies
        .slice(0, 5)
        .map((m) => m.name)
        .join(", ");
      return {
        message: `Here are some movies currently showing: ${movieList}. Would you like to know more about any specific movie?`,
        quickActions: ["Check Schedule", "Book Tickets", "All Movies"],
        data: movies,
        confidence: 0.8,
      };
    } catch (error) {
      return {
        message:
          "I'm having trouble fetching movie information right now. Please try again later.",
        confidence: 0.3,
      };
    }
  }

  private async handleScheduleInquiry(
    entities: Record<string, any>
  ): Promise<ChatResponse> {
    try {
      const schedules = await schedulesApi.getAllUser();

      if (entities.date) {
        const filteredSchedules = schedules.filter(
          (s) =>
            s.start_movie_time.toString().includes(entities.date) ||
            s.start_movie_time.toString().includes("today")
        );
        if (filteredSchedules.length > 0) {
          const scheduleInfo = filteredSchedules
            .map(
              (s) =>
                `${s.movie?.name || "Movie"} at ${new Date(
                  s.start_movie_time
                ).toLocaleTimeString()} in ${s.cinemaRoom?.name || "Cinema"}`
            )
            .join(", ");
          return {
            message: `Here are the shows for ${entities.date}: ${scheduleInfo}`,
            quickActions: ["Book Tickets", "More Times", "Other Days"],
            data: filteredSchedules,
            confidence: 0.9,
          };
        }
      }

      const todaySchedules = schedules
        .slice(0, 3)
        .map(
          (s) =>
            `${s.movie?.name || "Movie"} at ${new Date(
              s.start_movie_time
            ).toLocaleTimeString()}`
        )
        .join(", ");

      return {
        message: `Today's shows include: ${todaySchedules}. What time works best for you?`,
        quickActions: ["Book Tickets", "All Times", "Tomorrow"],
        data: schedules,
        confidence: 0.8,
      };
    } catch (error) {
      return {
        message:
          "I'm having trouble fetching schedule information right now. Please try again later.",
        confidence: 0.3,
      };
    }
  }

  private async handleBookingInquiry(): Promise<ChatResponse> {
    return {
      message:
        "I can help you book tickets! You can book online through our website or I can guide you through the process. What movie would you like to see?",
      quickActions: ["Check Movies", "View Schedule", "Book Now"],
      confidence: 0.9,
    };
  }

  private async handlePromotionInquiry(): Promise<ChatResponse> {
    return {
      message:
        "We have great promotions! Check out our student discounts, family packages, and special weekday offers. Would you like to know about specific deals?",
      quickActions: ["Student Discount", "Family Package", "Weekday Special"],
      confidence: 0.9,
    };
  }

  private async handleProductInquiry(): Promise<ChatResponse> {
    try {
      const products = await productsApi.getAllUser();
      const foodItems = products
        .filter((p) => p.category === "food" || p.category === "drink")
        .slice(0, 5);
      const foodList = foodItems.map((p) => p.name).join(", ");

      return {
        message: `We have delicious snacks and drinks! Popular items include: ${foodList}. You can order at our concession stand or through our mobile app.`,
        quickActions: ["View Menu", "Order Food", "Prices"],
        data: products,
        confidence: 0.8,
      };
    } catch (error) {
      return {
        message:
          "We have a great selection of snacks and beverages at our concession stand! You can order food and drinks during your visit.",
        quickActions: ["View Menu", "Order Food"],
        confidence: 0.7,
      };
    }
  }

  private handleGreeting(): ChatResponse {
    return {
      message:
        "Hello! I'm your cinema assistant. I can help you find movies, check schedules, book tickets, and answer questions about our services. What can I help you with today?",
      quickActions: [
        "Find Movies",
        "Check Schedule",
        "Book Tickets",
        "Food & Drinks",
      ],
      confidence: 0.9,
    };
  }

  private handleFarewell(): ChatResponse {
    return {
      message:
        "Thank you for chatting with me! Have a great time at the movies. Feel free to come back if you need any help!",
      quickActions: ["Book Tickets", "Check Schedule"],
      confidence: 0.9,
    };
  }

  private handleHelp(): ChatResponse {
    return {
      message:
        "I can help you with:\n• Finding movies and show times\n• Booking tickets\n• Information about food and drinks\n• Promotions and discounts\n• General cinema questions\n\nJust ask me anything!",
      quickActions: [
        "Find Movies",
        "Check Schedule",
        "Book Tickets",
        "Food & Drinks",
      ],
      confidence: 0.9,
    };
  }

  // Main message processing with hybrid approach
  async processMessage(userMessage: string): Promise<ChatResponse> {
    // First, try pattern matching for common queries
    const { intent, confidence, entities } = this.recognizeIntent(userMessage);

    // If confidence is high enough, use pattern-based response
    if (confidence >= 0.6) {
      switch (intent) {
        case "movie_search":
          return await this.handleMovieSearch(entities);
        case "schedule_inquiry":
          return await this.handleScheduleInquiry(entities);
        case "booking_inquiry":
          return await this.handleBookingInquiry();
        case "promotion_inquiry":
          return await this.handlePromotionInquiry();
        case "product_inquiry":
          return await this.handleProductInquiry();
        case "greeting":
          return this.handleGreeting();
        case "farewell":
          return this.handleFarewell();
        case "help":
          return this.handleHelp();
        default:
          break;
      }
    }

    // For low confidence or unknown intents, use AI service
    const aiResponse = await this.callAIService(userMessage, CINEMA_CONTEXT);
    return {
      message: aiResponse,
      quickActions: ["Find Movies", "Check Schedule", "Book Tickets", "Help"],
      confidence: 0.5,
      isCustomQuestion: true,
    };
  }
}

export const frontendChatbot = new FrontendChatbot();
