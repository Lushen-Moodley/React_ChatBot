
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async (request: Request) => {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    // Parse incoming JSON safely
    const body: unknown = await request.json();

    // Check that the body is an object
    if (
      typeof body !== "object" ||
      body === null ||
      !("prompt" in body) ||
      !("conversationId" in body)
    ) {
      return Response.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { prompt, conversationId } = body;

    // Validate prompt
    if (
      typeof prompt !== "string" ||
      !prompt.trim() ||
      prompt.length > 1000
    ) {
      return Response.json(
        { error: "Valid prompt is required" },
        { status: 400 }
      );
    }

    // Validate conversation ID
    if (
      typeof conversationId !== "string" ||
      !conversationId.trim()
    ) {
      return Response.json(
        { error: "Conversation ID is required" },
        { status: 400 }
      );
    }

    // Send prompt to OpenAI
    const response = await openai.responses.create({
      model: "gpt-4o-mini",
      input: prompt,
      temperature: 0.2,
      max_output_tokens: 200,
    });

    // Return response to React
    return Response.json({
      id: response.id,
      message: response.output_text,
    });

  } catch (error) {
    console.error("Chat function error:", error);

    return Response.json(
      { error: "Unable to process request" },
      { status: 500 }
    );
  }
};
