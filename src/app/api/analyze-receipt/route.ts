import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { imageBase64 } = await req.json();

        if (!imageBase64) {
            return NextResponse.json({ message: "No image provided" }, { status: 400 });
        }

        const geminiApiKey = process.env.GEMINI_API_KEY;
        if (!geminiApiKey) {
            return NextResponse.json({ message: "GEMINI_API_KEY not configured in environment" }, { status: 500 });
        }

        // imageBase64 has a prefix like data:image/jpeg;base64,...
        const match = imageBase64.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
        let mimeType = "image/jpeg";
        let base64Data = imageBase64;

        if (match) {
            mimeType = match[1];
            base64Data = match[2];
        }

        const payload = {
            contents: [{
                parts: [
                    { text: "Analyze this receipt. Extract the total amount, a brief description (e.g. vendor name and item), and categorize it into ONE of these exact strings: 'Software', 'Travel', 'Rent & Office', 'Equipment', 'Marketing', 'Operations'. Respond ONLY with a valid JSON object like this: {\"amount\": 1200, \"description\": \"Uber - Airport Ride\", \"category\": \"Travel\"}. Do not include markdown formatting or any other text in your response." },
                    {
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Data
                        }
                    }
                ]
            }],
            generationConfig: {
                temperature: 0.1,
                responseMimeType: "application/json",
            }
        };

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errorText = await res.text();
            console.error("Gemini API error:", errorText);
            return NextResponse.json({ message: "Failed to analyze receipt with AI. Please try again or enter details manually." }, { status: 500 });
        }

        const data = await res.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

        let jsonStr = content.trim();
        if (jsonStr.startsWith("```json")) {
            jsonStr = jsonStr.replace(/```json/g, "").replace(/```/g, "").trim();
        } else if (jsonStr.startsWith("```")) {
            jsonStr = jsonStr.replace(/```/g, "").trim();
        }

        const parsed = JSON.parse(jsonStr);

        return NextResponse.json(parsed);

    } catch (error: any) {
        console.error("Receipt analysis error:", error);
        return NextResponse.json({ message: error.message || "Failed to process receipt image" }, { status: 500 });
    }
}
