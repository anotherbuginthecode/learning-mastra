import { Mastra } from '@mastra/core'
import { LibSQLStore } from '@mastra/libsql'
import { PinoLogger } from '@mastra/loggers'
import { meetingAssistantAgent } from './agents/meeting-assistant-agent'
import { registerApiRoute } from '@mastra/core/server'
import { bot } from '../chat'

export const mastra = new Mastra({
  agents: { meetingAssistantAgent },
  storage: new LibSQLStore({
    id: 'mastra-storage',
    url: 'file:./mastra.db',
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  server: {
    apiRoutes: [
      registerApiRoute("/webhooks/slack", {
        method: "POST",
        handler: async (c) => {
          // Return the Response, and run the agent in the background so Slack gets its ack within 3s.
          return bot.webhooks.slack(c.req.raw, {
            waitUntil: (task) => {
              void task.catch((err) => console.error('Slack background task failed', err))
            },
          })
        }
      }),
    ],
  }
})
