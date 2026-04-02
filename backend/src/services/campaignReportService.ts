// import { GoogleGenerativeAI } from "@google/generative-ai";
// const genAI = new GoogleGenerativeAI(process.env.TAVILY_API_KEY || "");

import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

class CampaignReportService {

  async generateReport({ plan, prediction, collectedInfo }: any) {

    const prompt = `
You are a senior marketing strategist and AI campaign analyst.

Convert raw prediction data into a highly insightful campaign intelligence report.

---

### INPUT

CAMPAIGN PLAN:
${plan}

PREDICTION DATA:
${JSON.stringify(prediction)}

TARGET CONTEXT:
${JSON.stringify(collectedInfo)}

---

### REPORT STRUCTURE (STRICT)

Write in paragraph format.

Each section must:
- Start with emoji heading
- Follow with explanation
- Interpret numbers (not just repeat them)
- Give reasoning + implications

---

### SECTIONS

1. 📊 Overall Campaign Performance  
Explain success score, probability, and risk in business terms.

2. 📈 Engagement & Conversion Potential  
Explain CTR, engagement rate, and conversion likelihood.
Mention WHY it's high/low.

3. ❤️ Emotional Impact & Virality  
Explain emotional triggers and viral probability.

4. 🎯 Audience Fit & Messaging Alignment  
Explain how well campaign connects with audience.

5. 📚 Competitive & Historical Positioning  
Compare with typical campaigns in SaaS/tech space.

6. 🧠 Strategic Strengths  
Explain what is working and why it matters.

7. ⚠️ Key Weaknesses & Risks  
Explain weaknesses with impact (not generic).

8. 🚀 Optimization Strategy  
Give VERY PRACTICAL improvements:
- messaging tweaks
- content ideas
- CTA changes
- platform improvements

9. 🔮 Performance Forecast & Next Steps  
Explain:
- expected trajectory
- what happens if unchanged
- what to do next

---

### STYLE RULES

- No bullet points
- No JSON
- No robotic tone
- Write like a real strategist
- Use simple language
- Use emojis only in headings

---

OUTPUT ONLY THE REPORT
`;

    const response = await groq.chat.completions.create({
      model: "llama3-70b-8192",
      messages: [
        {
          role: "system",
          content: "You are a senior marketing strategist."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
    });

    const text = response.choices[0]?.message?.content?.trim();

    return text || "No report generated";
  }
}

export default new CampaignReportService();
