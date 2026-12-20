import { Chat, type Message, type Thread } from 'chat'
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

// Memory scoping:
// - thread   = this Slack thread (conversation history)
// - resource = the channel in shared channels (team-wide memory), the user in DMs
async function reply(thread: Thread, message: Message) {
  const resourceId = thread.isDM ? message.author.userId : thread.channelId
  // Prefix the author so the model knows who said what in a shared thread.
  const text = `${message.author.fullName || message.author.userName}: ${message.text}`
  const result = await meetingAssistantAgent.generate(text, {
    // Include the resource in the thread id: Mastra pins a thread to the resource that created it.
    memory: { thread: `${resourceId}:${thread.id}`, resource: resourceId },
  })
  return result.text
}

// First @mention in a thread: subscribe so follow-ups are handled below.
bot.onNewMention(async (thread, message) => {
  await thread.subscribe()
  await thread.startTyping()
  await thread.post({ markdown: await reply(thread, message) })
})

// Every later message in a subscribed thread (no @mention needed).
bot.onSubscribedMessage(async (thread, message) => {
  if (message.author.isMe) return
  await thread.startTyping()
  await thread.post({ markdown: await reply(thread, message) })
})
