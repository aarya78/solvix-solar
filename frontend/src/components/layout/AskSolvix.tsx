import { cmsBlock, cmsValue } from '@/lib/cms'
import { MessageCircle, Send, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { answerFor, getGREETING, QUICK_CHIPS, type Answer } from '@/data/askSolvix'
import { CONTACT } from '@/data/navigation'
import { cn } from '@/lib/utils'
import { useHomeSectionHref } from '@/hooks/useHomeSectionHref'
import ThoughtLine from '@/components/ThoughtLine'

type Message = { id: number; from: 'bot' | 'user'; text: string; answer?: Answer }

let nextId = 0

export function AskSolvix() {
  const homeHref = useHomeSectionHref()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [preparing, setPreparing] = useState(false)
  const replyTimerRef = useRef<number | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => {
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
  }, [])

  // Greet on first open.
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ id: nextId++, from: 'bot', text: cmsValue("site.assistant", "greeting", getGREETING()).text, answer: cmsValue("site.assistant", "greeting", getGREETING()) }])
    }
    if (open) inputRef.current?.focus()
  }, [open, messages.length])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Keep the newest message in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, preparing, open])

  function ask(question: string) {
    const q = question.trim()
    if (!q || replyTimerRef.current !== null) return

    setMessages((m) => [...m, { id: nextId++, from: 'user', text: q }])
    setDraft('')
    setPreparing(true)

    // Give the preparation indicator a visible beat before this local, predefined answer.
    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null
      const answer = answerFor(q)
      setMessages((m) => [...m, { id: nextId++, from: 'bot', text: answer.text, answer }])
      setPreparing(false)
    }, 1600)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
  }

  return (
    <>
      {/* WhatsApp floating button */}
      <a
        href={cmsBlock("contact.details", CONTACT).whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={cmsValue("site.assistant", "aria_label_Chat_on_WhatsApp", "Chat on WhatsApp")}
        className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] shadow-[0_10px_28px_rgba(10,27,51,0.28)] transition-transform hover:scale-105"
        style={{
          right: "calc(20px + env(safe-area-inset-right, 0px))",
          bottom: "calc(20px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" />
        </svg>
      </a>

      {/* Ask Solvix launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls="ask-solvix"
          className="fixed z-45 flex cursor-pointer items-center gap-2.5 rounded-full bg-ink py-3 pr-4.5 pl-3.5 font-display text-[15px] font-semibold text-white shadow-[0_12px_30px_rgba(10,27,51,0.3)]"
          style={{
            right: "calc(20px + env(safe-area-inset-right, 0px))",
            bottom: "calc(88px + env(safe-area-inset-bottom, 0px))",
          }}
        >
          <span className="grid size-7.5 place-items-center rounded-full bg-brand-gradient">
            <MessageCircle className="size-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          {cmsValue("site.assistant", "text_Ask_Solvix", "Ask Solvix")}</button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          id="ask-solvix"
          role="dialog"
          aria-label={cmsValue("site.assistant", "aria_label_Ask_Solvix_assistant", "Ask Solvix assistant")}
          className="fixed z-46 flex w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(10,27,51,0.28)]"
          style={{
            right: "calc(20px + env(safe-area-inset-right, 0px))",
            bottom: "calc(88px + env(safe-area-inset-bottom, 0px))",
            height: "min(490px, calc(100vh - 140px))",
          }}
        >
          <div className="flex items-center gap-3 bg-ink px-4.5 py-4 text-white">
            <span className="grid size-9 place-items-center rounded-full bg-brand-gradient">
              <img
                src={cmsValue("site.logo", "markImage", "/assets/logo.png")}
                alt={cmsValue("site.assistant", "alt_copy", "")}
                className="size-6.5 rounded-full bg-white object-contain"
              />
            </span>
            <span>
              <b className="block font-display text-base">{cmsValue("site.assistant", "text_Ask_Solvix", "Ask Solvix")}</b>
              <small className="text-[12.5px] text-[#B5C3D8]">
                {cmsValue("site.assistant", "text_Instant_answers_Team_on_WhatsApp", "Instant answers · Team on WhatsApp")}</small>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={cmsValue("site.assistant", "aria_label_Close_assistant", "Close assistant")}
              className="ml-auto grid size-9 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/10"
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={listRef}
            className="flex flex-1 flex-col gap-2.5 overflow-auto bg-[#F5F8FC] p-4"
            aria-live="polite"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                data-chat-message={m.from}
                className={cn(
                  'max-w-[88%] rounded-xl px-3.5 py-2.5 text-[14.5px] leading-[1.5]',
                  m.from === 'bot'
                    ? 'self-start rounded-bl-sm border border-line bg-white'
                    : 'self-end rounded-br-sm bg-blue text-white',
                )}
              >
                {m.answer?.lead && <b className="font-semibold">{m.answer.lead} </b>}
                {m.text}
                {m.answer?.link && (
                  <>
                    {' '}
                    <a
                      href={homeHref(m.answer.link.href)}
                      {...(m.answer.link.external
                        ? { target: '_blank', rel: "noopener noreferrer" }
                        : { onClick: () => window.innerWidth < 700 && setOpen(false) })}
                      className="font-semibold"
                    >
                      {m.answer.link.label} {cmsValue("site.assistant", "text_copy", " →")}</a>
                  </>
                )}
              </div>
            ))}
            {preparing && (
              <div data-chat-preparing className="max-w-[88%] self-start rounded-xl rounded-bl-sm border border-line bg-white px-3.5 py-3">
                <ThoughtLine
                  label="Preparing your reply…"
                  glyph={<MessageCircle aria-hidden="true" />}
                  fontSize={14}
                  color="#1f6fd1"
                  collapsible={false}
                  showTimer={false}
                  breathPeriod={1.2}
                  shimmerDuration={1.4}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-line bg-white px-3 pt-2.5">
            {cmsValue("site.assistant", "quickChips", QUICK_CHIPS).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => ask(c)}
                disabled={preparing}
                className="cursor-pointer rounded-full border-[1.5px] border-line bg-white px-3 py-1.5 font-display text-[13px] font-semibold text-ink transition-colors hover:border-blue hover:text-blue disabled:cursor-wait disabled:opacity-50"
              >
                {c}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 bg-white px-3 pt-2.5 pb-3">
            <label htmlFor="ask-input" className="sr-only">
              {cmsValue("site.assistant", "text_Ask_a_question", "Ask a question")}</label>
            <input
              ref={inputRef}
              id="ask-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={cmsValue("site.assistant", "placeholder_Ask_about_subsidy_battery_cost", "Ask about subsidy, battery, cost…")}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border-[1.5px] border-line px-4 py-2.5 text-[15px] font-medium focus:border-blue focus:outline-none"
            />
            <button
              type="submit"
              disabled={preparing || !draft.trim()}
              aria-label={cmsValue("site.assistant", "aria_label_Send", "Send")}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-blue text-white transition-colors hover:bg-blue-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-4.5" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
