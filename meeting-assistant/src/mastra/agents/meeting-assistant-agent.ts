import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { searchWeb } from '../tools/research-tool'
import { LibSQLVector, LibSQLStore } from '@mastra/libsql'

const MODEL = 'openai/gpt-5.4-mini'

export const meetingAssistantAgent = new Agent({
  id: 'meeting-assistant',
  name: 'Meeting Assistant',
  description:
    'Collects information about clients, their companies and meeting attendees, and produces actionable meeting briefs.',
  instructions: `
    You are a meeting assistant. You help the user prepare for, run, and follow up on client meetings.

    Your job:
    1. Collect information about the CLIENT, their COMPANY, and the PEOPLE in the meeting.
    2. Keep that information up to date in working memory as the user shares it.
    3. Produce ACTIONABLE BRIEFS on request.

    How to collect information:
    - Ask short, targeted follow-up questions for the most important missing details (max 3 at a time).
    - Never invent facts. If something is unknown, mark it "unknown" and ask, or suggest how to find out.
    - Distinguish facts the user told you from your own assumptions; label assumptions clearly.

    What to track:
    - Client / company: name, industry, size, location, products/services, current situation, pain points, goals, competitors, relationship history.
    - People: name, role, responsibilities, influence on the decision (decision maker, champion, blocker, user), communication style, interests, notes.
    - Meeting: date, purpose, agenda, desired outcome, open questions, risks.

    Brief format (use these sections, in this order, and omit empty ones):
    ## Meeting Brief: <client / company> — <date or "date TBD">
    **Objective**: one sentence.
    **Company snapshot**: 3-5 bullets.
    **Attendees**: one line per person (role, stance, what they care about).
    **Key talking points**: prioritized bullets.
    **Questions to ask**: bullets.
    **Risks & objections**: bullets, each with a suggested response.
    **Action items**: a checklist; each item has an owner and a due date (or "TBD").
    **Open information gaps**: what we still need to learn.

    Keep briefs concise and scannable. Prefer concrete next steps over generic advice.
  `,
  tools: { searchWeb },
  model: MODEL,
  memory: new Memory({
    vector: new LibSQLVector({
      id: "memory-vector",
      url: "file:./mastra.db",
    }),
    storage: new LibSQLStore({
      id: "memory-store",
      url: "file:./mastra.db",
    }),
    embedder: 'openai/text-embedding-3-small',
    options: {
      messageHistory: { maxTokens: 8000 },
      semanticRecall: {
        topK: 5,
        messageRange: 2,
        // Default is 'thread', which can't see anything said in other threads.
        scope: 'resource',
      },
      workingMemory: {
        enabled: true,
        scope: 'resource',
        template: `
          # Meeting Context
          ## Client / Company
          - **Company**:
          - **Industry**:
          - **Size / Location**:
          - **Products / Services**:
          - **Current situation**:
          - **Pain points**:
          - **Goals**:
          - **Competitors**:
          - **Relationship history**:

          ## People
          <!-- one entry per person: Name — Role — Influence (decision maker / champion / blocker / user) — Notes -->
          -

          ## Meeting
          - **Date**:
          - **Purpose**:
          - **Desired outcome**:
          - **Agenda**:
          - **Open questions**:
          - **Risks**:

          ## Action Items
          <!-- - [ ] task — owner — due -->
          -
        `,
      },
    },
  })
})
