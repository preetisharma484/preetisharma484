const Anthropic = require("@anthropic-ai/sdk");
const { YoutubeTranscript } = require("youtube-transcript");

const client = new Anthropic();

async function getTranscript(videoUrl) {
  const transcript = await YoutubeTranscript.fetchTranscript(videoUrl);
  return transcript.map((item) => item.text).join(" ");
}

async function extractInsights(transcript) {
  const message = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Extract the key insights from this transcript. Return a JSON object with these fields:
- topic: main subject of the video
- keyPoints: array of 3-5 most important points
- targetAudience: who this content is for
- mainTakeaway: single most valuable insight
- callToAction: suggested action for the audience

Transcript:
${transcript.slice(0, 8000)}

Return only valid JSON, no markdown.`,
      },
    ],
  });

  return JSON.parse(message.content[0].text);
}

async function generateLinkedInPost(insights) {
  const message = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Write a LinkedIn post based on these insights: ${JSON.stringify(insights)}

Requirements:
- Open with a bold one-line hook (avoid starting with "I")
- 150–250 words total
- Use single-sentence paragraphs with line breaks
- Include 3–5 relevant hashtags at the end
- End with a question that invites comments
- Tone: direct, professional, conversational`,
      },
    ],
  });

  return message.content[0].text;
}

async function generateInstagramCaption(insights) {
  const message = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Write an Instagram caption based on these insights: ${JSON.stringify(insights)}

Requirements:
- Start with an attention-grabbing first line (visible before "more")
- 100–150 words total
- Conversational and relatable tone
- Include a clear call-to-action
- End with 10–15 relevant hashtags on a new line
- Use 1–2 emojis naturally within the text`,
      },
    ],
  });

  return message.content[0].text;
}

async function generateXThread(insights) {
  const message = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Write an X (Twitter) thread based on these insights: ${JSON.stringify(insights)}

Requirements:
- 5–7 tweets
- First tweet is the hook — bold, curiosity-driven, under 280 characters
- Each subsequent tweet expands on one key point
- Number each tweet (1/, 2/, etc.)
- Last tweet has a call-to-action and asks for engagement
- Each tweet must be under 280 characters`,
      },
    ],
  });

  return message.content[0].text;
}

async function generateVisual(insights) {
  const message = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `Create a detailed image generation prompt for a social media visual based on these insights: ${JSON.stringify(insights)}

The prompt should describe:
- A visually striking scene or concept that represents the main topic
- Color palette and mood
- Style (e.g., minimalist, bold typography, photorealistic)
- Any text overlays or key visual elements

Return only the image prompt text, ready to use with an image generation API.`,
      },
    ],
  });

  return message.content[0].text;
}

async function repurposeVideo(videoUrl) {
  console.log("Fetching transcript...");
  const transcript = await getTranscript(videoUrl);

  console.log("Extracting insights...");
  const insights = await extractInsights(transcript);

  console.log("Generating LinkedIn post...");
  const linkedInPost = await generateLinkedInPost(insights);

  console.log("Generating Instagram caption...");
  const instagramCaption = await generateInstagramCaption(insights);

  console.log("Generating X thread...");
  const xThread = await generateXThread(insights);

  console.log("Generating visual...");
  const visualUrl = await generateVisual(insights);

  return {
    linkedIn: linkedInPost,
    instagram: instagramCaption,
    x: xThread,
    visual: visualUrl,
    insights: insights,
  };
}

const videoUrl = process.argv[2];
if (!videoUrl) {
  console.error("Usage: node index.js <youtube-url>");
  process.exit(1);
}

repurposeVideo(videoUrl)
  .then((result) => {
    console.log("\n=== CONTENT PACKAGE ===\n");
    console.log("LINKEDIN:\n", result.linkedIn);
    console.log("\nINSTAGRAM:\n", result.instagram);
    console.log("\nX THREAD:\n", result.x);
    console.log("\nVISUAL PROMPT:\n", result.visual);
  })
  .catch(console.error);
