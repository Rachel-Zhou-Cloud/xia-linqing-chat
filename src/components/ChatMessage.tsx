import { cn } from "@/lib/utils";
import type { DisplayMessage } from "@/hooks/useChat";

interface ChatMessageProps {
  message: DisplayMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-3 max-w-[85%] md:max-w-[75%]",
        isUser ? "ml-auto flex-row-reverse animate-slide-in-right" : "animate-slide-in-left"
      )}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full gradient-header flex items-center justify-center mt-1">
          <span className="text-primary-foreground text-sm font-serif font-semibold">
            夏
          </span>
        </div>
      )}

      <div
        className={cn(
          "px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words",
          isUser ? "chat-bubble-user" : "chat-bubble-ai"
        )}
      >
        {message.content || (
          <span className="typing-indicator flex gap-1.5 py-1">
            <span />
            <span />
            <span />
          </span>
        )}
      </div>
    </div>
  );
}
