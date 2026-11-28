import { describe, expect, it } from "vitest"
import {
  appendChatMessage,
  chatHistorySnapshot,
  cleanChatText,
} from "@/lib/competition-chat"
import {
  MAX_CHAT_LENGTH,
  MAX_CHAT_MESSAGES,
  type CompetitionChatMessage,
} from "@/lib/competition-types"

function message(id: string, text = "Привіт"): CompetitionChatMessage {
  return { id, authorId: "p1", author: "Гравець", text, at: 1000 }
}

describe("cleanChatText", () => {
  it("collapses whitespace and trims", () => {
    expect(cleanChatText("  привіт\nусім  ")).toBe("привіт усім")
  })

  it("ignores blank messages", () => {
    expect(cleanChatText("   \n  ")).toBe("")
  })

  it("truncates to the protocol limit", () => {
    expect(cleanChatText("а".repeat(MAX_CHAT_LENGTH + 50))).toHaveLength(
      MAX_CHAT_LENGTH
    )
  })
})

describe("appendChatMessage", () => {
  it("appends a new message", () => {
    const first = message("1")
    expect(appendChatMessage([first], message("2", "Грати?"))).toEqual([
      first,
      message("2", "Грати?"),
    ])
  })

  it("ignores duplicates", () => {
    const first = message("1")
    expect(appendChatMessage([first], first)).toEqual([first])
  })
})

describe("chatHistorySnapshot", () => {
  it("deduplicates ids and keeps the newest messages first-to-last", () => {
    const first = message("1")
    const second = message("2")
    expect(chatHistorySnapshot([first, first, second])).toEqual([first, second])
  })

  it("caps history to the most recent messages", () => {
    const history = Array.from({ length: MAX_CHAT_MESSAGES + 5 }, (_, index) =>
      message(String(index))
    )
    const result = chatHistorySnapshot(history)
    expect(result).toHaveLength(MAX_CHAT_MESSAGES)
    expect(result[0].id).toBe("5")
  })
})
