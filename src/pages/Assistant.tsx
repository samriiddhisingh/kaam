import {
  Globe2,
  RotateCcw,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { PageHeader } from "../components/PageHeader";
import { Badge } from "../components/ui/feedback";
import { Button } from "../components/ui/Button";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import {
  answerQuery,
  ASSISTANT_SUGGESTIONS,
  type AssistantReply,
  type AttendanceProposal,
  cancellationMessage,
  confirmationMessage,
  HINGLISH_SUGGESTIONS,
} from "../lib/assistant";
import { collectionStats } from "../lib/analytics";
import { monthKey, monthLabel, todayISO, uid } from "../lib/utils";

interface ChatMessage extends AssistantReply {
  id: string;
  role: "user" | "assistant";
  createdAt: string;
}

export default function Assistant() {
  const { user, mode } = useAuth();
  const { data, saveAttendance } = useData();
  const toast = useToast();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [resolved, setResolved] = useState<Record<string, "confirmed" | "cancelled">>({});
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const firstName = user?.fullName.split(" ")[0] ?? "there";
  const stats = collectionStats(data, monthKey());

  const initialMessage = useMemo<ChatMessage>(
    () => ({
      id: "welcome",
      role: "assistant",
      text: `Namaste ${firstName}. I can read your workspace — ${
        data.students.filter((student) => student.status === "active").length
      } active students and ${stats.pendingStudents.length} pending ${
        stats.pendingStudents.length === 1 ? "fee" : "fees"
      } for ${monthLabel(monthKey())}.\n\nAsk me in English, Hindi or Hinglish. I'll propose any attendance change and wait for your confirmation before saving.`,
      createdAt: new Date().toISOString(),
    }),
    // Only build the welcome message once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    setMessages([initialMessage]);
  }, [initialMessage]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  function sendMessage(rawQuery: string) {
    const query = rawQuery.trim();
    if (!query || thinking) return;

    const userMessage: ChatMessage = {
      id: uid(),
      role: "user",
      text: query,
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setThinking(true);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const reply = answerQuery(query, data);
      setMessages((current) => [
        ...current,
        { ...reply, id: uid(), role: "assistant", createdAt: new Date().toISOString() },
      ]);
      setThinking(false);
    }, 420);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMessage(input);
  }

  async function handleConfirm(messageId: string, proposal: AttendanceProposal) {
    const student = data.students.find((item) => item.id === proposal.studentId);
    if (!student) {
      toast.error("Student not found", "This student may have been deleted.");
      return;
    }
    if (proposal.date > todayISO()) {
      toast.error("Future date", "Attendance can only be recorded for today or earlier.");
      return;
    }

    setConfirmingId(messageId);
    try {
      await saveAttendance([
        {
          studentId: proposal.studentId,
          classId: proposal.classId,
          date: proposal.date,
          status: proposal.status,
        },
      ]);
      setResolved((current) => ({ ...current, [messageId]: "confirmed" }));
      setMessages((current) => [
        ...current,
        {
          id: uid(),
          role: "assistant",
          text: confirmationMessage(proposal),
          createdAt: new Date().toISOString(),
        },
      ]);
      toast.success("Attendance saved", `${proposal.studentName} · ${proposal.dateLabel}`);
    } catch (error) {
      toast.error(
        "Could not save attendance",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setConfirmingId(null);
    }
  }

  function handleCancel(messageId: string, proposal: AttendanceProposal) {
    setResolved((current) => ({ ...current, [messageId]: "cancelled" }));
    setMessages((current) => [
      ...current,
      {
        id: uid(),
        role: "assistant",
        text: cancellationMessage(proposal.language),
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  function resetChat() {
    setMessages([initialMessage]);
    setResolved({});
    setInput("");
    setThinking(false);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="KAAM Assistant"
        title="Ask your workspace"
        description="Natural language in, real records out. Nothing is changed until you confirm."
        action={
          <Button variant="secondary" size="sm" onClick={resetChat}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New chat
          </Button>
        }
      />

      <div className="flex flex-wrap items-start gap-2 rounded-xl border border-amber-200/70 bg-warn-light/60 px-3.5 py-2.5 text-[12px] text-ink-600">
        <Badge tone="amber">Demo mode</Badge>
        <p className="min-w-0 flex-1 leading-relaxed">
          This assistant uses a local intent engine — no external AI API is configured. It answers
          only from records in this workspace and never invents data.{" "}
          {mode === "supabase" ? "Records are read from your Supabase database." : "Records are stored in this browser."}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_310px]">
        <section className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
          <header className="flex items-center gap-2.5 border-b border-line px-4 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-light">
              <Sparkles className="h-4 w-4 text-accent-700" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">KAAM Assistant</p>
              <p className="text-[10px] text-ink-400">
                Local engine · reads {data.students.length} students, {data.attendance.length} attendance
                records
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-[10px] text-ink-400">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Ready
            </span>
          </header>

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-canvas/40 px-4 py-5"
            aria-live="polite"
            aria-label="Assistant conversation"
          >
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <div className="flex max-w-[88%] items-start gap-2">
                    <p className="rounded-2xl rounded-br-md bg-ink px-3.5 py-2.5 text-[13px] leading-relaxed text-white">
                      {message.text}
                    </p>
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-linen text-ink-500">
                      <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-light text-accent-700">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 max-w-[90%]">
                    <div className="rounded-2xl rounded-tl-md border border-line bg-surface px-3.5 py-2.5 shadow-sm">
                      <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink-600">
                        {message.text}
                      </p>

                      {message.bullets && message.bullets.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {message.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-1.5 text-[12px] text-ink-500"
                            >
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      )}

                      {message.table && (
                        <div className="mt-2.5 overflow-x-auto rounded-lg border border-line">
                          <table className="w-full border-collapse text-left text-[11px]">
                            <thead className="bg-canvas/70">
                              <tr>
                                {message.table.columns.map((column) => (
                                  <th
                                    key={column}
                                    scope="col"
                                    className="whitespace-nowrap px-2.5 py-1.5 font-medium text-ink-400"
                                  >
                                    {column}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                              {message.table.rows.map((row, rowIndex) => (
                                <tr key={`${message.id}-${rowIndex}`}>
                                  {row.map((cell, cellIndex) => (
                                    <td
                                      key={`${message.id}-${rowIndex}-${cellIndex}`}
                                      className="whitespace-nowrap px-2.5 py-1.5 text-ink-600"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {message.proposal && (
                        <div className="mt-3 rounded-xl border border-accent/25 bg-accent-tint p-3">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-accent-700">
                            Proposed change
                          </p>
                          <p className="mt-1 text-[12px] text-ink-600">
                            {message.proposal.studentName} ·{" "}
                            <span className="font-medium capitalize">{message.proposal.status}</span> ·{" "}
                            {message.proposal.dateLabel}
                          </p>
                          {message.proposal.classTitle && (
                            <p className="mt-0.5 text-[10px] text-ink-400">
                              {message.proposal.classTitle}
                            </p>
                          )}

                          {resolved[message.id] ? (
                            <div className="mt-2.5">
                              <Badge tone={resolved[message.id] === "confirmed" ? "green" : "neutral"}>
                                {resolved[message.id] === "confirmed"
                                  ? "Saved to attendance"
                                  : "Cancelled — nothing changed"}
                              </Badge>
                            </div>
                          ) : (
                            <div className="mt-2.5 flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => void handleConfirm(message.id, message.proposal!)}
                                loading={confirmingId === message.id}
                                disabled={confirmingId !== null && confirmingId !== message.id}
                              >
                                Confirm
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleCancel(message.id, message.proposal!)}
                                disabled={confirmingId !== null}
                              >
                                Cancel
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ),
            )}

            {thinking && (
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-light text-accent-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-line bg-surface px-3.5 py-3">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 rounded-full bg-ink-300"
                      style={{ animation: "blink 1.2s infinite", animationDelay: `${dot * 0.15}s` }}
                    />
                  ))}
                  <span className="sr-only">Assistant is thinking</span>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-line p-3.5">
            <div className="flex items-end gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Ask the assistant
              </label>
              <input
                id="assistant-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="e.g. Show students with pending fees"
                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 text-[13px] text-ink placeholder:text-ink-300 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                autoComplete="off"
              />
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11"
                disabled={!input.trim() || thinking}
                aria-label="Send message"
              >
                <SendHorizontal className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <p className="mt-2 text-[10px] text-ink-400">
              Press Enter to send. Changes are saved only after you confirm. Demo mode — no external
              AI service is called.
            </p>
          </form>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
            <p className="text-[12px] font-semibold text-ink">Try asking</p>
            <ul className="mt-2.5 space-y-1.5">
              {ASSISTANT_SUGGESTIONS.slice(0, 4).map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={thinking}
                    className="w-full rounded-lg border border-line bg-canvas/40 px-2.5 py-2 text-left text-[11px] leading-relaxed text-ink-600 transition-colors hover:border-accent/40 hover:bg-accent-tint/50 hover:text-ink disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
              <Globe2 className="h-3.5 w-3.5 text-accent-700" aria-hidden="true" />
              Hinglish mein poochhiye
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {HINGLISH_SUGGESTIONS.slice(0, 3).map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={thinking}
                    className="w-full rounded-lg border border-line bg-canvas/40 px-2.5 py-2 text-left text-[11px] leading-relaxed text-ink-600 transition-colors hover:border-accent/40 hover:bg-accent-tint/50 hover:text-ink disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["English", "हिंदी", "Hinglish"].map((language) => (
                <span
                  key={language}
                  className="rounded-full border border-line bg-canvas/50 px-2 py-0.5 text-[10px] text-ink-500"
                >
                  {language}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-accent/15 bg-accent-tint p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-accent-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Safe by default
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-600">
              The assistant only searches your records. Any write becomes a proposal with the
              student, status and date — you confirm before it is saved.
            </p>
            <p className="mt-2 text-[10px] leading-relaxed text-ink-400">
              Names work best in English, as saved in your student profiles.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
