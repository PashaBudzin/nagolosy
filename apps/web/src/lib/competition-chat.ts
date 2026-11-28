import {
  MAX_CHAT_LENGTH,
  MAX_CHAT_MESSAGES,
  type CompetitionChatMessage,
} from "@/lib/competition-types"

/** Mirrors the server's cleaning rules so the UI never sends blank text. */
export function cleanChatText(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, MAX_CHAT_LENGTH)
}

/** Append a broadcast, ignoring duplicates from replays or resyncs. */
export function appendChatMessage(
  messages: CompetitionChatMessage[],
  incoming: CompetitionChatMessage
): CompetitionChatMessage[] {
  if (messages.some((message) => message.id === incoming.id)) return messages
  return [...messages, incoming].slice(-MAX_CHAT_MESSAGES)
}

/** Normalize a `welcome` snapshot: dedupe ids and keep the most recent messages. */
export function chatHistorySnapshot(
  history: CompetitionChatMessage[]
): CompetitionChatMessage[] {
  const seen = new Set<string>()
  return history
    .filter((message) => {
      if (seen.has(message.id)) return false
      seen.add(message.id)
      return true
    })
    .slice(-MAX_CHAT_MESSAGES)
}
