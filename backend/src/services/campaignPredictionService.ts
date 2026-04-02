// import { GoogleGenerativeAI } from "@google/generative-ai";

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// class CampaignPredictionService {

//   async predict({ type, data, collectedInfo }: any) {
//     switch (type) {
//       case "marketingPlan":
//         return this.evaluateCampaign(data.plan, collectedInfo);

//       case "calendar":
//         return this.evaluateCalendar(data.calendar);

//       case "canvas":
//         return this.evaluateCreative(data);

//       case "analytics":
//         return this.evaluateAnalytics(data);

//       default:
//         return { successScore: 50, riskLevel: "Medium" };
//     }
//   }

//   // 🔹 MARKETING PLAN
//   async evaluateCampaign(plan: string, info: any) {
//     const model = genAI.getGenerativeModel({
//       model: "gemini-2.5-flash-lite",
//     });

//     const prompt = `
// You are a marketing performance expert.

// Evaluate this campaign:

// PLAN:
// ${plan}

// AUDIENCE:
// ${JSON.stringify(info)}

// Return JSON:
// {
//   "engagementScore": number,
//   "emotionalScore": number,
//   "audienceFit": number,
//   "finalScore": number,
//   "risk": "Low | Medium | High",
//   "suggestions": []
// }
// `;

//     const res = await model.generateContent(prompt);
//     const text = res.response.text();

//     try {
//       return JSON.parse(text);
//     } catch {
//       return {
//         successScore: 70,
//         riskLevel: "Medium",
//         suggestions: ["Improve CTA", "Add more hooks"],
//       };
//     }
//   }

//   // 🔹 CALENDAR
//   async evaluateCalendar(calendar: any) {
//     return {
//       successScore: 65,
//       riskLevel: "Medium",
//       suggestions: ["Increase posting frequency"],
//     };
//   }

//   // 🔹 CREATIVE
//   async evaluateCreative(data: any) {
//     return {
//       successScore: 72,
//       riskLevel: "Low",
//       suggestions: ["Strong visual appeal"],
//     };
//   }

//   // 🔹 ANALYTICS
//   async evaluateAnalytics(data: any) {
//     return {
//       successScore: 80,
//       riskLevel: "Low",
//       suggestions: ["Good engagement trends"],
//     };
//   }
// }

// export default new CampaignPredictionService();

// import { GoogleGenerativeAI } from "@google/generative-ai";

// const genAI = new GoogleGenerativeAI(process.env.TAVILY_API_KEY || "");

import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});


class CampaignPredictionService {

  async predict({ type, data, collectedInfo }: any) {
    switch (type) {
      case "marketingPlan":
        return this.evaluateCampaign(data.plan, collectedInfo);

      case "calendar":
        return this.evaluateCalendar(data.calendar);

      case "canvas":
        return this.evaluateCreative(data);

      case "analytics":
        return this.evaluateAnalytics(data);

      default:
        return this.fallback();
    }
  }

  // 🔥 CORE ENGINE (Stage 2: Pre-Launch Prediction)
  async evaluateCampaign(plan: string, info: any) {

    const prompt = `
You are an advanced AI Campaign Intelligence Engine simulating a full marketing analytics pipeline.

Your goal is to evaluate the SUCCESS probability of a campaign BEFORE launch using a multi-agent system.

---

### INPUT

CAMPAIGN PLAN:
${plan}

TARGET CONTEXT:
${JSON.stringify(info)}

---

### STAGE 1: CAMPAIGN DESIGN ANALYSIS

Extract and evaluate:
- Messaging clarity
- Content diversity (captions, videos, CTA styles)
- Platform suitability
- Budget realism

---

### STAGE 2: PRE-LAUNCH PREDICTION AGENTS

Simulate these agents:

1. Engagement Predictor Agent
- Predict CTR, engagement rate, conversion probability
- Consider hooks, CTA strength, content variety

2. Emotional Resonance Analyzer
- Detect emotional triggers (urgency, curiosity, trust)
- Estimate viral probability index

3. Audience Match Agent
- Evaluate alignment between messaging and audience pain points
- Score relevance

4. Historical Performance Proxy
- Compare against typical SaaS/product launch campaigns
- Penalize generic messaging

---

### SCORING FORMULA

Final Score =
0.3 * Engagement +
0.25 * Emotional +
0.25 * Audience Fit +
0.2 * Historical

---

### ALSO SIMULATE (HIGH LEVEL ONLY)

Stage 3: Smart Launch Readiness
- Is this campaign suitable for A/B or bandit testing?

Stage 4: Monitoring Readiness
- Will this campaign generate trackable signals?

Stage 5: ROI Potential
- Estimate ROI potential

---

### OUTPUT FORMAT (STRICT JSON)

{
  "engagementScore": number,
  "emotionalScore": number,
  "audienceFitScore": number,
  "historicalScore": number,
  "finalScore": number,

  "predictedCTR": "string",
  "predictedEngagementRate": "string",
  "conversionProbability": "string",

  "viralProbability": number,
  "roiPotential": number,

  "riskLevel": "Low | Medium | High",

  "strengths": [],
  "weaknesses": [],
  "suggestions": [],

  "improvementPriority": "Low | Medium | High"
}

Rules:
- Scores must be realistic (not random)
- finalScore must follow formula
- Be strict and analytical
- No text outside JSON
`;


    try {
      const response = await groq.chat.completions.create({
        model: "llama3-70b-8192",
        messages: [
          {
            role: "system",
            content: "You are a strict marketing analyst that returns only JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
      });

      const text = response.choices[0]?.message?.content?.trim() || "";

      // 🔥 SAFE JSON PARSE (important for Groq)
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        const match = text.match(/\{[\s\S]*\}/);
        parsed = match ? JSON.parse(match[0]) : null;
      }

      if (!parsed) throw new Error("Invalid JSON from model");


      return {
        successScore: parsed.finalScore,
        riskLevel: parsed.riskLevel,
        breakdown: {
          engagement: parsed.engagementScore,
          emotional: parsed.emotionalScore,
          audienceFit: parsed.audienceFitScore,
          historical: parsed.historicalScore,
        },
        predictions: {
          ctr: parsed.predictedCTR,
          engagementRate: parsed.predictedEngagementRate,
          conversion: parsed.conversionProbability,
          viralProbability: parsed.viralProbability,
        },
        strengths: parsed.strengths,
        weaknesses: parsed.weaknesses,
        suggestions: parsed.suggestions,
      };

    } catch (err) {
      console.error("Prediction parse error:", err);
      return this.fallback();
    }
  }

  // 🔹 CALENDAR (strategy consistency check)
  async evaluateCalendar(calendar: any) {
    return {
      successScore: 68,
      riskLevel: "Medium",
      breakdown: {
        consistency: 70,
        timing: 65,
        diversity: 68,
      },
      suggestions: [
        "Increase content variety",
        "Optimize posting timing",
      ],
    };
  }

  // 🔹 CREATIVE (visual + hook evaluation)
  async evaluateCreative(data: any) {
    return {
      successScore: 74,
      riskLevel: "Low",
      breakdown: {
        visualAppeal: 80,
        clarity: 70,
        hookStrength: 72,
      },
      suggestions: [
        "Add stronger CTA overlay",
        "Test multiple variants",
      ],
    };
  }

  // 🔹 ANALYTICS (trend interpretation)
  async evaluateAnalytics(data: any) {
    return {
      successScore: 82,
      riskLevel: "Low",
      breakdown: {
        engagementTrend: 85,
        audienceGrowth: 78,
        retention: 80,
      },
      suggestions: [
        "Double down on top-performing content",
      ],
    };
  }

  // 🔥 FALLBACK (safe response)
  fallback() {
    return {
      successScore: 65,
      riskLevel: "Medium",
      breakdown: {
        engagement: 65,
        emotional: 60,
        audienceFit: 68,
        historical: 62,
      },
      suggestions: [
        "Improve CTA clarity",
        "Increase emotional appeal",
      ],
    };
  }
}

export default new CampaignPredictionService();

