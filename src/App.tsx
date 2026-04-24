import { useState, useCallback } from "react";
import { Settings, Trash2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatArea } from "@/components/ChatArea";
import { ChatInput } from "@/components/ChatInput";
import { SettingsModal } from "@/components/SettingsModal";
import { useChat } from "@/hooks/useChat";
import { getStoredConfig } from "@/lib/api";

function App() {
  const { messages, isStreaming, sendMessage, clearMessages } = useChat();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = useCallback(
    async (text: string) => {
      setError(null);
      const config = getStoredConfig();
      if (!config.apiKey) {
        setSettingsOpen(true);
        return;
      }
      try {
        await sendMessage(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : "发送失败");
      }
    },
    [sendMessage]
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-border bg-card">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full gradient-header flex items-center justify-center shadow-soft">
              <span className="text-primary-foreground text-sm font-serif font-semibold">
                夏
              </span>
            </div>
            <div>
              <h1 className="text-base font-serif font-semibold text-foreground leading-tight">
                与夏林清对话
              </h1>
              <p className="text-xs text-muted-foreground">
                行动研究者 · 教育者 · 社运参与者
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setShowInfo(!showInfo)}
              title="关于"
            >
              <Info className="h-4 w-4" />
            </Button>
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={clearMessages}
                title="清空对话"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setSettingsOpen(true)}
              title="API 设置"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Info banner */}
        {showInfo && (
          <div className="border-t border-border px-4 py-3 gradient-sidebar animate-fade-in-up">
            <div className="max-w-5xl mx-auto">
              <p className="text-sm text-foreground leading-relaxed">
                夏林清（1953-），辅仁大学心理系教授，社会科学院前院长。
                24岁赴纺织厂做女工，后在哈佛大学攻读博士期间参与台湾工运。
                她翻译了 Schon 和 Argyris 的核心著作，发展出「斗室星空法」「在地人形」「政治历史皱褶」等本土概念。
                此虚拟人基于
                <span className="font-medium"> BAT-S 动态人格模型</span>
                ——通过 Believe（北极星）、Attract（吸引源）、Turn（转向习惯）和 Step-Stone（知识地基）的碰撞来模拟人格的真实"抖动"。
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Chat area */}
      <ChatArea messages={messages} onQuestionClick={handleSend} />

      {/* Error toast */}
      {error && (
        <div className="px-4 pb-2">
          <div className="max-w-3xl mx-auto bg-destructive/10 text-destructive border border-destructive/20 rounded-lg px-4 py-2.5 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-3 hover:opacity-70 transition-smooth"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isStreaming} />

      {/* Settings modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
