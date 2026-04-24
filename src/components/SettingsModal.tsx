import { useState, useEffect } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStoredConfig, storeConfig, type ApiConfig } from "@/lib/api";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESETS = [
  {
    label: "LongCat (每日免费)",
    baseUrl: "https://api.longcat.chat/openai",
    model: "LongCat-Flash-Chat",
  },
  {
    label: "通义千问",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: "qwen-plus",
  },
  {
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o",
  },
];

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [config, setConfig] = useState<ApiConfig>(getStoredConfig);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setConfig(getStoredConfig());
      setSaved(false);
    }
  }, [open]);

  const handleSave = () => {
    storeConfig(config);
    setSaved(true);
    setTimeout(() => onClose(), 600);
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setConfig((c) => ({ ...c, baseUrl: preset.baseUrl, model: preset.model }));
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md bg-card rounded-xl border border-border shadow-elevated animate-modal-in max-h-[90vh] overflow-y-auto scrollbar-thin"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="text-lg font-serif font-semibold text-foreground">
            API 设置
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-5 space-y-5">
          {/* Presets */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              快速选择
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => applyPreset(p)}
                  className={`px-3 py-1.5 rounded-md text-xs border transition-smooth ${
                    config.baseUrl === p.baseUrl
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border hover:bg-secondary"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Connection Mode */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              连接方式
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setConfig((c) => ({ ...c, directMode: true }))}
                className={`flex-1 px-3 py-2 rounded-lg text-sm border transition-smooth ${
                  config.directMode
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover:bg-secondary"
                }`}
              >
                直连模式
              </button>
              <button
                onClick={() => setConfig((c) => ({ ...c, directMode: false }))}
                className={`flex-1 px-3 py-2 rounded-lg text-sm border transition-smooth ${
                  !config.directMode
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover:bg-secondary"
                }`}
              >
                代理模式
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {config.directMode
                ? "手机/外网：浏览器直接调用 API（推荐）"
                : "内网：通过本地 localhost:3001 代理转发"}
            </p>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={config.apiKey}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, apiKey: e.target.value }))
                }
                placeholder="sk-..."
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 pr-10 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Base URL */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Base URL
            </label>
            <input
              type="text"
              value={config.baseUrl}
              onChange={(e) =>
                setConfig((c) => ({ ...c, baseUrl: e.target.value }))
              }
              placeholder="https://api.longcat.chat/openai"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
            />
          </div>

          {/* Model */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              模型名称
            </label>
            <input
              type="text"
              value={config.model}
              onChange={(e) =>
                setConfig((c) => ({ ...c, model: e.target.value }))
              }
              placeholder="LongCat-Flash-Chat"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-5 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSave}>
            {saved ? "已保存" : "保存设置"}
          </Button>
        </div>
      </div>
    </div>
  );
}
