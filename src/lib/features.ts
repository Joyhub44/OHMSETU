/**
 * Feature switches. The AI Mentor and AI Project Generator call the paid Anthropic API, so they
 * stay off (shown as "Coming soon") until both NEXT_PUBLIC_AI_MENTOR_ENABLED=true and a server-side
 * ANTHROPIC_API_KEY are set. NEXT_PUBLIC_ values are inlined at build time, so redeploy after changing it.
 */
export const AI_MENTOR_ENABLED = process.env.NEXT_PUBLIC_AI_MENTOR_ENABLED === "true";
