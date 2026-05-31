const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic();

async function generateLinkedInPost(insights) {
  const prompt = `
    Write a LinkedIn post based on these insights: ${JSON.stringify(insights)}

    Requirements:
    - Open with a bold one-line hook (avoid starting with "I")
    - 150–250 words total
    - Use single-sentence paragraphs with line breaks
    - Include 3–5 relevant hashtags at the end
    - End with a question that invites comments
    - Tone: direct, professional, conversational
  `;

  const message = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  return message.content[0].text;
}

async function generateVisual(insights) {
  const imagePrompt = `
    Create a clean, professional social media graphic.
    Main text overlay: "${insights.coreMessage}"
    Style: Minimal, modern, bold sans-serif typography on a solid or gradient background.
    No photography. No faces. Brand palette: deep navy and white.
    Aspect ratio: square (1:1 for Instagram and LinkedIn).
  `;

  const result = await agent.generateImage({
    prompt: imagePrompt,
    width: 1080,
    height: 1080,
    model: 'flux'
  });

  return result.imageUrl;
}

// Example usage
const exampleInsights = {
  topic: "AI in marketing",
  keyPoint: "Companies using AI see 3x higher ROI on ad spend",
  audience: "marketing professionals",
  callToAction: "share your experience with AI tools",
};

generateLinkedInPost(exampleInsights)
  .then((post) => console.log("Generated LinkedIn Post:\n\n" + post))
  .catch(console.error);
