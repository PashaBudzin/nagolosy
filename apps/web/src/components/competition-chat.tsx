import { useEffect, useRef, useState, type FormEvent } from "react"
import {
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiChat3Line,
  RiSendPlane2Line,
} from "@remixicon/react"
import { Button } from "@/components/ui/button"
import {
  MAX_CHAT_LENGTH,
  type CompetitionChatMessage,
} from "@/lib/competition-types"
import { cn } from "@/lib/utils"

interface CompetitionChatProps {
  messages: CompetitionChatMessage[]
  playerId: string
  connected: boolean
  onSend: (text: string) => boolean
}

function formatTime(at: number): string {
  return new Date(at).toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function CompetitionChat({
  messages,
  playerId,
  connected,
  onSend,
}: CompetitionChatProps) {
  const [open, setOpen] = useState(true)
  const [draft, setDraft] = useState("")
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, open])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onSend(draft)) return
    setDraft("")
  }

  return (
    <section className="rounded-xl border bg-card">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left transition-colors hover:bg-muted/50"
      >
        <RiChat3Line className="size-5 text-primary" />
        <h2 className="font-semibold">Чат кімнати</h2>
        <span className="ml-auto text-muted-foreground">
          {open ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
        </span>
      </button>

      {open && (
        <div className="border-t">
          <div
            ref={listRef}
            className="flex max-h-48 flex-col gap-2 overflow-y-auto p-3"
          >
            {messages.length === 0 ? (
              <p className="py-3 text-center text-sm text-muted-foreground">
                Поки що немає повідомлень. Почніть розмову!
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {messages.map((message) => {
                  const own = message.authorId === playerId
                  return (
                    <li
                      key={message.id}
                      className={cn(
                        "rounded-md px-3 py-2 text-sm",
                        own ? "bg-primary/10" : "bg-muted/40"
                      )}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold">
                          {message.author}
                          {own && (
                            <span className="ml-1 font-normal text-muted-foreground">
                              (ви)
                            </span>
                          )}
                        </span>
                        <time
                          className="shrink-0 text-xs text-muted-foreground"
                          dateTime={new Date(message.at).toISOString()}
                        >
                          {formatTime(message.at)}
                        </time>
                      </div>
                      <p className="mt-0.5 break-words whitespace-pre-wrap">
                        {message.text}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t p-3"
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_CHAT_LENGTH}
              aria-label="Повідомлення в чат"
              placeholder={
                connected ? "Напишіть повідомлення…" : "Немає з'єднання"
              }
              disabled={!connected}
              className="h-9 min-w-0 flex-1 rounded-md border bg-input/30 px-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/50 disabled:opacity-50"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!connected || !draft.trim()}
            >
              <RiSendPlane2Line />
              Надіслати
            </Button>
          </form>
        </div>
      )}
    </section>
  )
}
