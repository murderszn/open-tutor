import { AGENT_SPECS } from './agentSpecs.js';

export const assistants = AGENT_SPECS.map(({ id, role, category, badge, description, guardrail, samplePrompt }) => ({
  id,
  role,
  category,
  badge,
  description,
  guardrail,
  samplePrompt,
}));
