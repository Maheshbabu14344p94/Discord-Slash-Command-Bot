import { GoogleGenerativeAI } from '@google/generative-ai';
import env from '../config/env';

export interface AIAnalysisResult {
  summary: string;
  category: 'auth' | 'billing' | 'database' | 'performance' | 'ui' | 'general' | 'moderation';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  suggestedResponse: string;
  suggestedTeam: 'Backend' | 'Frontend' | 'DBA' | 'Support' | 'Security';
  confidence: number;
  tokensUsed: number;
  processingTime: number;
}

class AIService {
  private ai: GoogleGenerativeAI | null = null;

  constructor() {
    if (env.GEMINI_API_KEY) {
      try {
        this.ai = new GoogleGenerativeAI(env.GEMINI_API_KEY);
        console.log('🌌 Gemini AI Service initialized successfully.');
      } catch (err) {
        console.error('❌ Failed to initialize Gemini AI SDK:', err);
      }
    } else {
      console.log('ℹ️ No GEMINI_API_KEY configured. Running in Intelligent Mock AI mode.');
    }
  }

  /**
   * Analyze a Discord slash command interaction (e.g., a bug report)
   */
  public async analyzeInteraction(
    commandName: string,
    options: Record<string, any>
  ): Promise<AIAnalysisResult> {
    const startTime = Date.now();
    const contentToAnalyze = options.issue || options.text || options.description || JSON.stringify(options);

    // 1. Live Gemini AI Mode
    if (this.ai) {
      try {
        const model = this.ai.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: 'application/json' },
        });

        const prompt = `
          You are the AI Intelligence module of the Nebula Command Center.
          Analyze the following Discord slash command payload (command: "/${commandName}") and extract structured issue details.
          
          Input Text: "${contentToAnalyze}"
          
          You must return a JSON object that strictly adheres to the following TypeScript interface:
          {
            "summary": string; // A concise, clear, single-sentence summary of the core issue.
            "category": "auth" | "billing" | "database" | "performance" | "ui" | "general" | "moderation"; // Categorize the issue.
            "priority": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; // Determine priority based on business impact.
            "suggestedResponse": string; // A polite, professional message to send back to the Discord user acknowledging the issue and stating next steps.
            "suggestedTeam": "Backend" | "Frontend" | "DBA" | "Support" | "Security"; // Recommended team to assign.
            "confidence": number; // Confidence score between 0.0 and 1.0.
          }
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const parsed = JSON.parse(responseText.trim()) as Omit<AIAnalysisResult, 'tokensUsed' | 'processingTime'>;

        return {
          ...parsed,
          tokensUsed: 250, // Approximation
          processingTime: Date.now() - startTime,
        };
      } catch (err) {
        console.error('[AI Service Error] Gemini request failed. Falling back to local NLP:', err);
      }
    }

    // 2. Local Intelligent NLP Fallback Mode
    // Simulate a natural network delay of 800-1500ms
    const delay = 800 + Math.floor(Math.random() * 700);
    await new Promise((resolve) => setTimeout(resolve, delay));

    return this.generateIntelligentMock(contentToAnalyze, startTime);
  }

  /**
   * Generates a highly realistic, keyword-matched mock AI analysis
   */
  private generateIntelligentMock(text: string, startTime: number): AIAnalysisResult {
    const lowerText = text.toLowerCase();
    
    let category: AIAnalysisResult['category'] = 'general';
    let priority: AIAnalysisResult['priority'] = 'MEDIUM';
    let summary = 'General system notification received';
    let suggestedTeam: AIAnalysisResult['suggestedTeam'] = 'Support';
    let suggestedResponse = 'Thanks for letting us know! Our support team has been notified and will look into this shortly.';
    let confidence = 0.88;

    // Keyword matching rules
    if (lowerText.includes('login') || lowerText.includes('auth') || lowerText.includes('password') || lowerText.includes('sign in') || lowerText.includes('token')) {
      category = 'auth';
      priority = lowerText.includes('broken') || lowerText.includes('down') || lowerText.includes('fail') ? 'CRITICAL' : 'HIGH';
      summary = 'Authentication service experiencing login failures or credential verification blocks.';
      suggestedTeam = 'Backend';
      suggestedResponse = '🚨 Alert: We are seeing login reports and are investigating a possible authentication outage. The backend team is on it!';
      confidence = 0.96;
    } else if (lowerText.includes('billing') || lowerText.includes('stripe') || lowerText.includes('payment') || lowerText.includes('checkout') || lowerText.includes('credit card') || lowerText.includes('price')) {
      category = 'billing';
      priority = lowerText.includes('error') || lowerText.includes('reject') || lowerText.includes('fail') ? 'CRITICAL' : 'HIGH';
      summary = 'Payment gateway checkout issue preventing subscription processing.';
      suggestedTeam = 'Backend';
      suggestedResponse = '💳 Payment Notification: Credit card processing is currently throwing errors. We are reviewing Stripe logs to resolve this.';
      confidence = 0.94;
    } else if (lowerText.includes('database') || lowerText.includes('postgres') || lowerText.includes('sql') || lowerText.includes('query') || lowerText.includes('replica') || lowerText.includes('lag')) {
      category = 'database';
      priority = 'HIGH';
      summary = 'Database read-replica latency spike causing queries to lag.';
      suggestedTeam = 'DBA';
      suggestedResponse = '🗄 Database Status: We are observing database query latency. Our DBA team is optimizing connections and checking index locks.';
      confidence = 0.92;
    } else if (lowerText.includes('slow') || lowerText.includes('latency') || lowerText.includes('performance') || lowerText.includes('load') || lowerText.includes('timeout')) {
      category = 'performance';
      priority = 'HIGH';
      summary = 'API response latency spike causing client timeouts.';
      suggestedTeam = 'Backend';
      suggestedResponse = '⚡ Performance Warning: The API is experiencing high loads. We are scaling up cluster nodes and reviewing cache policies.';
      confidence = 0.90;
    } else if (lowerText.includes('css') || lowerText.includes('layout') || lowerText.includes('safari') || lowerText.includes('chrome') || lowerText.includes('mobile') || lowerText.includes('button') || lowerText.includes('ui') || lowerText.includes('color')) {
      category = 'ui';
      priority = 'LOW';
      summary = 'Minor frontend UI alignment anomalies reported in specific browser viewports.';
      suggestedTeam = 'Frontend';
      suggestedResponse = '🎨 UI Review: Thanks for reporting this design bug. Our frontend team will adjust the layout styles for Safari in the next release.';
      confidence = 0.89;
    } else if (lowerText.includes('spam') || lowerText.includes('bot') || lowerText.includes('captcha') || lowerText.includes('raid') || lowerText.includes('troll')) {
      category = 'moderation';
      priority = 'HIGH';
      summary = 'Discord server experiencing spam infiltration or raid behavior.';
      suggestedTeam = 'Security';
      suggestedResponse = '🛡 Security Alert: We detected spam bots in general chat. Captcha controls are being tightened, and moderation scripts have been triggered.';
      confidence = 0.95;
    } else {
      // General fallback report analysis
      summary = text.length > 60 ? text.substring(0, 60) + '...' : text;
      summary = `User filed system report: "${summary}"`;
    }

    return {
      summary,
      category,
      priority,
      suggestedResponse,
      suggestedTeam,
      confidence,
      tokensUsed: 120 + Math.floor(Math.random() * 30),
      processingTime: Date.now() - startTime,
    };
  }
}

export const aiService = new AIService();
export default aiService;
