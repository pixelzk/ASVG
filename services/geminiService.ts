import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a world-class SVG artist and animator. 
Your goal is to generate high-quality, stand-alone SVG code based on the user's prompt.

RULES:
1. Return ONLY valid SVG code. Do not include markdown code blocks (e.g., \`\`\`svg). Do not include explanations.
2. The SVG MUST be animated. Use native SVG animations (<animate>, <animateTransform>, <animateMotion>) or CSS keyframes within a <style> tag inside the SVG.
3. The SVG should be self-contained, scalable (use viewBox), and visually appealing with good color palettes.
4. Ensure the animations loop infinitely.
5. If the prompt is complex, break it down into simple geometric shapes combined to form the image.
6. Default viewport should be roughly 500x500 unless specified otherwise.
7. Optimize for code size where possible, but prioritize visual quality and smooth animation.

For the specific request "cow riding a horse", ensure:
- The horse legs move (galloping effect).
- The cow bounces slightly to simulate riding.
- Background elements (like scrolling grass or clouds) are a plus.
`;

export const generateAnimatedSvg = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Slightly creative but sticking to valid syntax
      },
    });

    let svgCode = response.text || '';

    // Cleanup in case the model ignores the "no markdown" rule
    svgCode = svgCode.replace(/```svg/g, '').replace(/```/g, '').trim();
    
    // Basic validation
    if (!svgCode.startsWith('<svg') && !svgCode.includes('<svg')) {
       // If it doesn't start with SVG, try to find the first tag
       const startIndex = svgCode.indexOf('<svg');
       const endIndex = svgCode.lastIndexOf('</svg>');
       if (startIndex !== -1 && endIndex !== -1) {
         svgCode = svgCode.substring(startIndex, endIndex + 6);
       } else {
         throw new Error("No valid SVG found in response");
       }
    }

    return svgCode;
  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};