import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, age, height, weight, bloodGroup, files } = body;

    // Calculate BMI for context
    const bmi = (weight / ((height / 100) ** 2)).toFixed(1);

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", // 2026 stable model
      systemInstruction: "You are a senior medical diagnostic AI. You MUST analyze all provided images and PDFs. Your suggestions and diet plan MUST be based on the specific findings (like glucose levels, cholesterol, etc.) found in the reports."
    });

    // Construct the multi-modal prompt
    const prompt = `Analyze this patient:
      Name: ${fullName}, Age: ${age}, BMI: ${bmi}, Blood Group: ${bloodGroup}.
      
      TASK: 
      1. Extract all clinical values from the attached reports.
      2. Provide a diet plan and medical suggestions based STRICTLY on these findings.
      
      JSON OUTPUT FORMAT:
      {
        "labMetrics": [{ "parameter": "Glucose", "value": "140", "range": "70-100", "status": "High" }],
        "dietPlan": {
          "morning": { "meals": ["Item 1"], "calories": 400 },
          "afternoon": { "meals": ["Item 1"], "calories": 700 },
          "evening": { "meals": ["Item 1"], "calories": 500 }
        },
        "healthRiskLevel": "High",
        "potentialDiseases": ["Based on report values"],
        "medicalTreatment": ["Actionable steps based on report"]
      }`;

    // Convert file array to Gemini parts
    const fileParts = files.map(f => ({
      inlineData: { mimeType: f.type, data: f.base64 }
    }));

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }, ...fileParts] }],
      generationConfig: { responseMimeType: "application/json" }
    });

    const aiResponse = JSON.parse(result.response.text());

    return NextResponse.json({ 
      success: true, 
      data: { fullName, bmi, analysisResult: aiResponse } 
    });

  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ success: false, error: "Report analysis failed." }, { status: 500 });
  }
}