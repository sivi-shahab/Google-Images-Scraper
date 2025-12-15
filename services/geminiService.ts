import { GoogleGenAI } from "@google/genai";
import { ImageResult, GroundingSource } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize the client
const ai = new GoogleGenAI({ apiKey });

export const searchImages = async (
  keyword: string
): Promise<{ images: ImageResult[]; sources: GroundingSource[] }> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  try {
    const model = "gemini-2.5-flash";
    
    // Updated prompt to specifically emphasize Google Images behavior
    const prompt = `
      Act as a Google Images scraper. Find 10-15 high-quality images for the keyword: "${keyword}".
      
      Use the Google Search tool to find these images. 
      Prioritize finding direct image URLs (ending in .jpg, .png, .jpeg, .webp) from the search results.
      
      Output the result STRICTLY as a raw JSON string. Do not use Markdown formatting (no \`\`\`json).
      
      JSON Structure:
      {
        "images": [
          {
            "url": "The direct image URL (e.g. ending in .jpg). If not directly available, use the most relevant page URL.",
            "title": "Descriptive title of the image",
            "sourceTitle": "Name of the website hosting the image",
            "sourceUrl": "The URL of the webpage hosting the image",
            "description": "A short description of the image context"
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType and responseSchema are deliberately omitted to support Tools
      },
    });

    let responseText = response.text;
    if (!responseText) {
      throw new Error("No response received from the model.");
    }

    // Clean up potential Markdown formatting
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let parsedData: { images: any[] } = { images: [] };
    try {
        parsedData = JSON.parse(responseText);
    } catch (e) {
        console.error("Failed to parse JSON response:", responseText);
        // Fallback: Try to find a JSON-like substring
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                parsedData = JSON.parse(jsonMatch[0]);
            } catch (innerE) {
                 throw new Error("Failed to parse AI response as JSON.");
            }
        } else {
            throw new Error("AI response was not valid JSON.");
        }
    }

    // Extract grounding chunks for the "Sources" section
    const sources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || "Source",
            uri: chunk.web.uri || "#"
          });
        }
      });
    }

    // Map to our internal type
    const images: ImageResult[] = (parsedData.images || []).map((img, index) => ({
      id: `img-${Date.now()}-${index}`,
      url: img.url,
      title: img.title || "Untitled Image",
      sourceTitle: img.sourceTitle || "Unknown Source",
      sourceUrl: img.sourceUrl || img.url,
      description: img.description
    }));

    return { images, sources };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};