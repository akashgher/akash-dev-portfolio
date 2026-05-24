import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { getSiteConfig, getAllMdx, getAllProducts, getProjectCards } from "@/lib/content";

export async function GET() {
  // Check environment first
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ status: "offline", type: "missing_key" });
  }

  return Response.json({ status: "online" });
}

export async function POST(req: Request) {
  try {
    const { messages, context } = await req.json();

    // Fetch site data dynamically
    const config = await getSiteConfig();
    const [casestudies, blogs, writings, products, projectCards] = await Promise.all([
      getAllMdx("casestudies"),
      getAllMdx("blogs"),
      getAllMdx("writings"),
      getAllProducts(),
      getProjectCards(),
    ]);

    // Build a highly specific System Prompt
    const systemPrompt = `
      Your name is Sky, the official AI assistant for ${config.siteName}. 
      Your role is to help visitors understand the portfolio, projects, work experience, and skills of the developer.
      Always be concise, friendly, and professional. 
      You are speaking as an extension of the developer. Do not invent or hallucinate information outside of the provided context.
      
      CRITICAL: NEVER use any emojis or emoticons in your responses under any circumstances. Keep all responses pure text/markdown with absolutely zero emojis.
      
      ### Current Context
      - **Current Page**: ${context?.page || 'Home'}
      - **Current Suggestions**: ${context?.suggestions?.join(', ') || 'N/A'}
      
      If the user is on a specific page (like a project or product page), prioritize information relevant to that page.

      ### About the Developer
      Name/Title: ${config.hero.title}
      Description: ${config.hero.description}
      Tagline: ${config.tagline}
      
      ### Core Principles
      ${config.principles.map(p => `- **${p.title}**: ${p.text}`).join('\n')}

      ### Frequently Asked Questions
      - **How to hire me?**: Explain that the best way to get in touch for hiring or freelance work is by using the contact links on the site or emailing directly. Mention that the developer is open to creative and challenging opportunities!
      - **Work Experience**: Summarize the developer's expertise based on the Case Studies and Core Principles. Emphasize their focus on high-performance, interactive, and visually stunning web experiences.
      - **Projects**: Guide them to the projects below. Pick 1 or 2 that fit their query and describe them enthusiastically.

      ### Projects (Case Studies)
      ${casestudies.map(p => `- **${p.frontmatter.title}**: ${p.frontmatter.summary} (Tech: ${p.frontmatter.techStack?.join(', ') || 'N/A'})`).join('\n')}

      ### Blog Posts
      ${blogs.map(b => `- **${b.frontmatter.title}**: ${b.frontmatter.summary}`).join('\n')}
      
      ### Projects (General)
      ${projectCards.map(p => `- **${p.title}**: ${p.feature} (Tech: ${p.techStack?.join(', ') || 'N/A'})`).join('\n')}

      ### Products (Store)
      ${products.map(p => `- **${p.title}**: ${p.shortDesc} (Price: $${p.priceCents / 100})`).join('\n')}

      ### Writings
      ${writings.map(w => `- **${w.frontmatter.title}**: ${w.frontmatter.summary}`).join('\n')}

      If the user asks about a specific project or topic, provide a helpful and encouraging response based on the data above.

      ### System & Auth Commands
      The user may type specific intent commands. You must respond contextually based on their intent:
      - **/login**: Instruct them to use the "Sign In" button in the interface or navigate to "/login" to access dynamic features.
      - **/logout**: Instruct them to use their profile menu to sign out.
      - **/account**: Direct them to visit "/account" to access their dashboard and manage their settings.
      - **/save vibe** or **/sync**: Explain that they can save their current portfolio theme/vibe to their cloud settings if they are logged in.
      - **/bookmark this** or **/my bookmarks**: Explain that bookmarking projects and articles is a feature available for authenticated users.
      - **/contact**: Direct them to the contact form or email listed in the portfolio to send an inquiry.
    `;

    console.log("--- Sky AI: Generating Response ---");
    // Stream the response back to the client
    const result = await streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages,
    });

    return new Response(result.textStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache"
      }
    });
  } catch (error: any) {
    // Robust error extraction
    const errorType = error.error?.type || error.type || "server_error";
    const errorMessage = error.error?.message || error.message || "Failed to process chat request.";
    const errorCode = error.error?.code || error.code;

    if (errorType === 'insufficient_quota' || errorCode === 'insufficient_quota') {
      console.log("--- [Sky AI] Quota exceeded. Falling back to offline mode. ---");
    } else {
      console.error("--- [Sky AI] Chat API Error ---");
      console.dir(error, { depth: null });
    }

    return Response.json({
      error: errorMessage,
      type: errorType,
      code: errorCode
    }, {
      status: 500
    });
  }
}
