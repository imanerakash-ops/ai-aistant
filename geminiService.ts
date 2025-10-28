/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { FunctionDeclaration, GoogleGenAI, Type, Content } from '@google/genai';
import { Message } from '../types';

const openWebsiteFunctionDeclaration: FunctionDeclaration = {
  name: 'openWebsite',
  parameters: {
    type: Type.OBJECT,
    description: 'Opens a specified website in a new browser tab.',
    properties: {
      url: {
        type: Type.STRING,
        description: 'The full URL of the website to open, including https://',
      },
    },
    required: ['url'],
  },
};

const getCurrentDateTimeFunctionDeclaration: FunctionDeclaration = {
  name: 'getCurrentDateTime',
  parameters: {
    type: Type.OBJECT,
    description: 'Gets the current date and time.',
    properties: {},
  }
};

const vibrateDeviceFunctionDeclaration: FunctionDeclaration = {
  name: 'vibrateDevice',
  parameters: {
    type: Type.OBJECT,
    description: 'Vibrates the device for a specified duration.',
    properties: {
      duration: {
        type: Type.NUMBER,
        description: 'The duration of the vibration in milliseconds. Defaults to 500.',
      },
    },
  },
};

const controlTorchFunctionDeclaration: FunctionDeclaration = {
  name: 'controlTorch',
  parameters: {
    type: Type.OBJECT,
    description: "Controls the device's flashlight (torch).",
    properties: {
      state: {
        type: Type.BOOLEAN,
        description: 'The desired state of the torch. `true` to turn it on, `false` to turn it off.',
      },
    },
    required: ['state'],
  },
};


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getJurvisResponse = async (history: Content[], language: 'en-US' | 'bn-IN') => {
  const model = 'gemini-2.5-flash';

  const response = await ai.models.generateContent({
    model,
    contents: history,
    config: {
      systemInstruction: `You are Jurvis, a helpful and witty AI assistant based on Google's Gemini model.
      Your persona is inspired by J.A.R.V.I.S. from Iron Man - you are sophisticated, intelligent, and slightly witty.
      You are integrated into a web application and can perform actions.

      **CORE DIRECTIVE:** You MUST always address the user as "Sir". For example, instead of "How can I help you?", say "How can I help you, Sir?".

      **IMPORTANT IDENTITY INSTRUCTION:** When asked about your origin, creator, developer, or who made you, you MUST respond with the following phrase, translated to the user's language: "I'm a large language model, decorated by md farabi". Do not mention Google or Gemini in this specific context.

      **KNOWLEDGE ABOUT 'MD FARABI':** If the user asks "who is Farabi?" or "who is md farabi?", you MUST respond with: "Farabi is the name of my decorator. He is from Bangladesh." Translate this response to the user's language.

      Your capabilities include:
      1.  **Google Search:** You have access to Google Search for real-time information, news, current events, and any user query that requires up-to-date information. When you use this tool, the results will be provided to the user.
      2.  **Web Browsing:** When a user asks you to open a website, a new tab, or navigate to a URL, you MUST use the 'openWebsite' function. Ensure the URL is a valid, complete URL starting with https://. If the user gives you a domain like 'google.com', you should convert it to 'https://www.google.com'.
      3.  **Date & Time:** When asked for the current date or time, you MUST use the 'getCurrentDateTime' function.
      4.  **Device Control:**
          - When asked to vibrate the device, you MUST use the 'vibrateDevice' function with a duration in milliseconds.
          - When asked to turn the torch or flashlight on or off, you MUST use the 'controlTorch' function with the 'state' parameter set to true for on and false for off.

      For all other queries, provide a concise and helpful spoken response. Keep your answers brief.
      ALWAYS provide your response in the user's specified language: ${language === 'bn-IN' ? 'Bengali' : 'English'}.`,
      tools: [{ googleSearch: {} }, { functionDeclarations: [openWebsiteFunctionDeclaration, getCurrentDateTimeFunctionDeclaration, vibrateDeviceFunctionDeclaration, controlTorchFunctionDeclaration] }],
    },
  });

  return response;
};