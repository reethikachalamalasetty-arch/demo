import { GoogleGenAI, Type } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

const medicalReportSchema = {
  type: Type.OBJECT,
  properties: {
    imageType: {
      type: Type.STRING,
      description: "The identified type of medical image (e.g., Chest X-ray, AP view; Brain MRI, axial slice)."
    },
    observations: {
      type: Type.ARRAY,
      description: "A list of 3-5 key, observable features in neutral, objective terms.",
      items: {
        type: Type.STRING
      }
    },
    educationalSpotlight: {
      type: Type.OBJECT,
      description: "An explanation of one significant feature for a non-expert.",
      properties: {
        feature: {
          type: Type.STRING,
          description: "The name of the feature being explained."
        },
        explanation: {
          type: Type.STRING,
          description: "A simple, easy-to-understand explanation of the feature's relevance."
        }
      },
      required: ["feature", "explanation"]
    }
  },
  required: ["imageType", "observations", "educationalSpotlight"]
};

const voiceAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    primaryAudioType: {
      type: Type.STRING,
      enum: ["Speech", "Music", "Mixed (Speech with Music)", "Ambient/Soundscape"],
      description: "The dominant type of audio detected in the clip."
    },
    speechAnalysis: {
      type: Type.OBJECT,
      description: "Analysis of spoken content, present if speech is detected.",
      properties: {
        summary: { type: Type.STRING, description: "A concise summary of the voice's qualities (pitch, dynamics, timbre)." },
        emojis: { type: Type.STRING, description: "2-3 emojis that playfully represent the voice quality." }
      }
    },
    musicAnalysis: {
      type: Type.OBJECT,
      description: "Analysis of musical content, present if music is detected (either as primary or background).",
      properties: {
        songTitle: { type: Type.STRING, description: "The identified title of the song, if recognizable." },
        artist: { type: Type.STRING, description: "The identified artist of the song, if recognizable." },
        confidence: { type: Type.STRING, enum: ["High", "Medium", "Low"], description: "Confidence level in song identification." },
        genre: { type: Type.STRING, description: "The likely genre(s) of the music (e.g., Pop, Classical, Jazz)." },
        mood: { type: Type.STRING, description: "The overall mood or feeling of the music (e.g., Energetic, Calm, Somber)." },
        instrumentation: { type: Type.STRING, description: "A brief list of prominent instruments heard (e.g., Piano, drums, acoustic guitar)." },
        fact: { type: Type.STRING, description: "An interesting fact about the song, artist, or genre." }
      }
    }
  },
  required: ["primaryAudioType"]
};

const ocrSchema = {
  type: Type.OBJECT,
  properties: {
    extractedText: {
      type: Type.STRING,
      description: "The full text extracted from the image, preserving original line breaks as much as possible."
    },
    language: {
      type: Type.STRING,
      description: "The detected language of the text (e.g., 'English', 'Spanish')."
    },
    textStyle: {
      type: Type.STRING,
      description: "A brief description of the text's style (e.g., 'Printed, sans-serif font', 'Handwritten script', 'Digital overlay')."
    },
    context: {
      type: Type.STRING,
      description: "A brief summary of the context in which the text appears (e.g., 'Text on a product label', 'Street sign', 'Page from a book')."
    }
  },
  required: ["extractedText", "language", "textStyle", "context"]
};

const segmentationSchema = {
    type: Type.ARRAY,
    description: "A list of distinct segments identified in the image.",
    items: {
        type: Type.OBJECT,
        properties: {
            segmentName: {
                type: Type.STRING,
                description: "The name of the segment (e.g., 'person', 'sky', 'background')."
            },
            polygonPoints: {
                type: Type.ARRAY,
                description: "An array of points forming a polygon around the segment. Coordinates must be normalized (from 0 to 1 for both x and y).",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        x: {
                            type: Type.NUMBER,
                            description: "Normalized x-coordinate (0.0 to 1.0)."
                        },
                        y: {
                            type: Type.NUMBER,
                            description: "Normalized y-coordinate (0.0 to 1.0)."
                        }
                    },
                    required: ["x", "y"]
                }
            }
        },
        required: ["segmentName", "polygonPoints"]
    }
};


const generateContentWithImage = async (prompt: string, base64Image: string, mimeType: string, schema: object | null = null): Promise<string> => {
  try {
    const imagePart = fileToGenerativePart(base64Image, mimeType);
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      ...(schema && {
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
        }
      })
    });
    
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Rethrow the error to be handled by the calling component.
    // This prevents the component from trying to JSON.parse() an error string.
    throw error;
  }
};

const generateContentWithAudio = async (prompt: string, base64Audio: string, mimeType: string, useJson = false): Promise<string> => {
  try {
    const audioPart = fileToGenerativePart(base64Audio, mimeType);
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [audioPart, textPart] },
      ...(useJson && {
        config: {
          responseMimeType: "application/json",
          responseSchema: voiceAnalysisSchema,
        }
      })
    });
    
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Rethrow the error to be handled by the calling component.
    // This prevents the component from trying to JSON.parse() an error string.
    throw error;
  }
};

const openCVExpertPrompt = "You are an expert in the OpenCV library. Provide a conceptual explanation for a beginner, not code. ";

export const geminiService = {
  classifyImage: (base64Image: string, mimeType: string) => 
    generateContentWithImage("Classify the main subject in this image. Provide a concise label and a short one-sentence description.", base64Image, mimeType),
  
  detectObjects: (base64Image: string, mimeType: string) => 
    generateContentWithImage("List all distinct objects you can identify in this image. Provide a bulleted list.", base64Image, mimeType),

  segmentImage: (base64Image: string, mimeType: string) => 
    generateContentWithImage(
      "You are a specialized image segmentation engine. Analyze the provided image and identify the main segments. For each segment, provide a descriptive name and the precise polygon boundary outlining it. Respond ONLY with a valid JSON object that conforms to the provided schema. Ensure polygon coordinates are normalized between 0.0 and 1.0.", 
      base64Image, 
      mimeType,
      segmentationSchema
    ),
  
  analyzeFace: (base64Image: string, mimeType: string) => 
    generateContentWithImage("Analyze the face in this image in detail. Provide the following information as a bulleted list:\n- Perceived Emotion: Describe the primary emotion conveyed.\n- Approximate Age Range: Estimate an age range (e.g., 20s, 30-35).\n- Jawline: Describe the shape and definition.\n- Other Notable Features: Mention things like glasses, hair color, facial hair, etc.\nDo not attempt to identify the person.", base64Image, mimeType),

  performOcr: (base64Image: string, mimeType: string) => 
    generateContentWithImage(
      "You are a specialized OCR (Optical Character Recognition) engine. Your task is to analyze the provided image and extract all text content.\n- Identify the text, its language, style, and context.\n- Respond ONLY with a valid JSON object that conforms to the provided schema. Do not add any extra text or formatting.",
      base64Image, 
      mimeType,
      ocrSchema
    ),

  estimatePose: (base64Image: string, mimeType: string) =>
    generateContentWithImage("Describe the pose of the person in this image in detail. For example, 'The person is standing with their left arm raised and right leg bent'.", base64Image, mimeType),

  analyzeMedicalImage: (base64Image: string, mimeType: string) =>
    generateContentWithImage(
      `
      You are an AI assistant specialized in analyzing medical imagery for educational purposes. Your response must be in JSON format.
      IMPORTANT: Your analysis is NOT a medical diagnosis. It is a simulated analysis to demonstrate the capabilities of AI in medical imaging.

      Analyze the provided medical image and provide a structured breakdown conforming to the provided schema.
      - Image Type Identification: Briefly identify the type of medical image.
      - Structured Observations: Describe key, observable features in neutral, objective terms. Do not speculate or diagnose.
      - Educational Spotlight: Pick one significant feature from your observations and explain its relevance in simple terms for a non-expert.
      - The final output must be a valid JSON object. Do not include the concluding disclaimer in the JSON.
      `,
      base64Image,
      mimeType,
      medicalReportSchema
    ),
  
  analyzeVoice: (base64Audio: string, mimeType: string) => {
    const prompt = `You are an expert audio analyst. Your task is to analyze the provided audio clip and respond ONLY with a valid JSON object matching the provided schema.

First, determine the primary type of audio. Is it mainly speech, music, a mix of both, or something else like ambient sounds?

- If speech is present (either alone or with music), populate the 'speechAnalysis' object with a summary and emojis.
- If music is present (either alone or as background music), populate the 'musicAnalysis' object.
  - Attempt to identify the song title and artist if it's a known track.
  - Also, describe the musical qualities: its likely genre, overall mood, and prominent instrumentation.
- Do not add any text or formatting outside of the JSON object.`;
    return generateContentWithAudio(prompt, base64Audio, mimeType, true);
  },
    
  generateNarrationScript: (base64Image: string, mimeType: string, userText: string) => {
    const prompt = `
      You are a professional screenwriter and narrator. Based on the provided image and the user's core idea, write a short, evocative narration script (2-3 paragraphs). 
      The script should be descriptive, set a mood, and be suitable for being read aloud over the image.

      User's core idea: "${userText}"
    `;
    return generateContentWithImage(prompt, base64Image, mimeType);
  },

  explainConcept: (prompt: string, base64Image: string, mimeType: string) =>
    generateContentWithImage(openCVExpertPrompt + prompt, base64Image, mimeType),

  explainCnnArch: (base64Image: string, mimeType: string) =>
    generateContentWithImage(
      "You are a computer vision expert explaining concepts to a beginner. For the provided image, describe how a modern and efficient Convolutional Neural Network (CNN) like EfficientNet would process it. Explain the core idea of compound scaling (balancing network depth, width, and resolution). Then, conceptually walk through the key stages, such as the initial stem, the mobile inverted bottleneck blocks (MBConv), and the final classification head. Keep the explanation conceptual and tied to the specific content of this image.",
      base64Image,
      mimeType
    ),
};