import { Chat } from 'chat'
import { createSlackAdapter } from '@chat-adapter/slack'
import { createMemoryState } from '@chat-adapter/state-memory'
import { meetingAssistantAgent } from './mastra/agents/meeting-assistant-agent'

export const bot = new Chat({
  userName: 'meeting-assistant',
  adapters: {
    // Reads SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET from the environment.
    slack: createSlackAdapter(),
  },
  state: createMemoryState(),
})

async function reply(threadId: string, authorId: string, text: string) {
  const result = await meetingAssistantAgent.generate(text, {
    memory: { thread: threadId, resource: authorId },
  })
  return result.text
}

// First @mention in a thread: subscribe so follow-ups are handled below.
bot.onNewMention(async (thread, message) => {
  await thread.subscribe()
  await thread.startTyping()
  await thread.post({ markdown: await reply(thread.id, message.author.userId, message.text) })
})

// Every later message in a subscribed thread (no @mention needed).
bot.onSubscribedMessage(async (thread, message) => {
  if (message.author.isMe) return
  await thread.startTyping()
  await thread.post({ markdown: await reply(thread.id, message.author.userId, message.text) })
})
