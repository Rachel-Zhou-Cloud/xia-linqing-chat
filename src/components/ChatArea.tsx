import { useRef, useEffect } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import type { DisplayMessage } from "@/hooks/useChat";
import { BookOpen } from "lucide-react";

interface ChatAreaProps {
  messages: DisplayMessage[];
  onQuestionClick?: (question: string) => void;
}

export function ChatArea({ messages, onQuestionClick }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center max-w-md animate-fade-in-up">
          <div className="w-20 h-20 rounded-full gradient-header flex items-center justify-center mx-auto mb-6 shadow-elevated">
            <span className="text-primary-foreground text-2xl font-serif font-bold">
              夏
            </span>
          </div>
          <h2 className="text-2xl font-serif font-semibold text-foreground mb-3">
            与夏林清对话
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-8">
            基于 BAT-S 动态人格模型，与行动研究者、教育者夏林清进行虚拟对话。
            她的每一次回应都带着信念的方向、经验的吸引、和转向习惯的个人印记。
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              "你为什么要去做纺织厂女工？",
              "什么是「斗室星空」？",
              "行动研究和传统研究有什么不同？",
            ].map((q) => (
              <button
                key={q}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:bg-secondary transition-smooth cursor-pointer"
                onClick={() => onQuestionClick?.(q)}
              >
                <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin">
      <div className="max-w-3xl mx-auto flex flex-col gap-4">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
