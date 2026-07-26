"use client";

/**
 * Challenge Editor component
 * Enhanced Monaco Editor wrapper with larger height, better toolbar, and clearer buttons.
 * Validates: Requirements 6.1, 6.9
 */

import { useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import type { OnMount } from "@monaco-editor/react";
import { useThemeStore } from "@/stores/theme-store";
import { Play, RotateCcw, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface ChallengeEditorProps {
  code: string;
  starterCode: string;
  isSubmitting: boolean;
  onCodeChange: (code: string) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const MAX_CHARACTERS = 10000;

export function ChallengeEditor({
  code,
  starterCode,
  isSubmitting,
  onCodeChange,
  onSubmit,
  onReset,
}: ChallengeEditorProps) {
  const { theme } = useThemeStore();
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value === undefined) return;
      if (value.length > MAX_CHARACTERS) {
        onCodeChange(value.slice(0, MAX_CHARACTERS));
        return;
      }
      onCodeChange(value);
    },
    [onCodeChange]
  );

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
    editor.focus();
  };

  return (
    <div className="flex flex-col w-full border-2 border-border rounded-xl overflow-hidden bg-card min-w-0 shadow-sm">
      {/* Enhanced Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="text-sm font-semibold text-foreground">
            Yechim kodi
          </span>
          <span className="text-xs text-muted-foreground hidden sm:inline">
            — JavaScript
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            disabled={isSubmitting || code === starterCode}
            title="Boshlang'ich kodga qaytarish"
            className="h-9 px-3 sm:px-4"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline ml-1.5">Tozalash</span>
          </Button>
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="h-9 px-4 sm:px-5 bg-green-600 hover:bg-green-700 text-white dark:bg-green-600 dark:hover:bg-green-700 shadow-sm"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span className="hidden sm:inline">Tekshirilmoqda...</span>
                <span className="sm:hidden">...</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Play className="h-4 w-4 fill-current" />
                <span>Ishga tushirish</span>
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Editor area — increased default height to 350px+ */}
      <div className="relative min-h-[300px] sm:min-h-[350px] max-h-[550px]">
        <Editor
          height="380px"
          language="javascript"
          theme={theme === "dark" ? "vs-dark" : "light"}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            lineNumbers: "on",
            fontSize: 15,
            tabSize: 2,
            wordWrap: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            readOnly: isSubmitting,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: "line",
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            folding: true,
            bracketPairColorization: { enabled: true },
            lineHeight: 22,
            cursorBlinking: "smooth",
            smoothScrolling: true,
          }}
        />

        {/* Character count */}
        <div className="absolute bottom-3 right-4 text-xs text-muted-foreground/70 bg-card/90 px-2.5 py-1 rounded-md border border-border/50">
          {code.length.toLocaleString()} / {MAX_CHARACTERS.toLocaleString()}
        </div>
      </div>

      {/* Helpful footer */}
      <div className="px-4 py-2 border-t border-border bg-muted/20">
        <p className="text-xs text-muted-foreground">
          💡 Kodingizni yozib bo&apos;lgach, &quot;Ishga tushirish&quot; tugmasini bosing
        </p>
      </div>
    </div>
  );
}
