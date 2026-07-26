"use client";

import { useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type { OnMount } from "@monaco-editor/react";
import { useEditorStore } from "@/stores/editor-store";
import { useCodeRunner } from "@/hooks/use-code-runner";
import { useThemeStore } from "@/stores/theme-store";
import { EditorToolbar } from "./editor-toolbar";
import { OutputPanel } from "./output-panel";

// Dynamic import Monaco Editor to prevent SSR issues
const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface CodeEditorProps {
  initialCode: string;
  language?: "javascript";
  readOnly?: boolean;
  maxCharacters?: number; // default: 10000
  onExecute?: (code: string) => void;
  onReset?: () => void;
}

/**
 * Monaco Editor wrapper component for JavaScript code editing and execution.
 * Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.10
 *
 * Features:
 * - JavaScript syntax highlighting and line numbers
 * - Character limit enforcement (default 10,000)
 * - Dark/light theme support
 * - Integrated code execution via useCodeRunner
 * - Reset to original code functionality
 */
export function CodeEditor({
  initialCode,
  language = "javascript",
  readOnly = false,
  maxCharacters = 10000,
  onExecute,
  onReset,
}: CodeEditorProps) {
  const { code, setCode, setOriginalCode, resetCode, setOutput, setIsExecuting } =
    useEditorStore();
  const { execute, isExecuting, result } = useCodeRunner();
  const { theme } = useThemeStore();
  const isInitialized = useRef(false);

  // Set initial code on mount
  useEffect(() => {
    if (!isInitialized.current) {
      setOriginalCode(initialCode);
      isInitialized.current = true;
    }
  }, [initialCode, setOriginalCode]);

  // Sync execution result to the editor store
  useEffect(() => {
    setOutput(result);
  }, [result, setOutput]);

  // Sync executing state to the editor store
  useEffect(() => {
    setIsExecuting(isExecuting);
  }, [isExecuting, setIsExecuting]);

  // Handle code changes with character limit enforcement (Requirement 3.1)
  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value === undefined) return;
      if (value.length > maxCharacters) {
        // Truncate to max characters
        setCode(value.slice(0, maxCharacters));
        return;
      }
      setCode(value);
    },
    [maxCharacters, setCode]
  );

  // Handle run action (Requirement 3.3)
  const handleRun = useCallback(async () => {
    onExecute?.(code);
    await execute(code);
  }, [code, execute, onExecute]);

  // Handle reset action (Requirement 3.10)
  const handleReset = useCallback(() => {
    resetCode();
    onReset?.();
  }, [resetCode, onReset]);

  // Monaco editor mount configuration (Requirement 3.2)
  const handleEditorMount: OnMount = (editor) => {
    // Focus the editor on mount for better UX
    editor.focus();
  };

  return (
    <div className="flex flex-col w-full border border-border rounded-lg overflow-hidden bg-card min-w-0">
      {/* Toolbar */}
      <EditorToolbar
        onRun={handleRun}
        onReset={handleReset}
        isExecuting={isExecuting}
        readOnly={readOnly}
      />

      {/* Editor area — responsive height: smaller on mobile, larger on desktop */}
      <div className="relative min-h-[180px] sm:min-h-[200px] max-h-[400px]">
        <Editor
          height="250px"
          language={language}
          theme={theme === "dark" ? "vs-dark" : "light"}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            lineNumbers: "on",
            fontSize: 14,
            tabSize: 2,
            wordWrap: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            readOnly,
            padding: { top: 8, bottom: 8 },
            renderLineHighlight: "line",
            suggestOnTriggerCharacters: !readOnly,
            quickSuggestions: !readOnly,
            folding: true,
            bracketPairColorization: { enabled: true },
          }}
        />

        {/* Character count indicator */}
        <div className="absolute bottom-2 right-4 text-xs text-muted-foreground bg-card/80 px-2 py-0.5 rounded">
          {code.length}/{maxCharacters}
        </div>
      </div>

      {/* Output panel */}
      <OutputPanel result={result} isExecuting={isExecuting} />
    </div>
  );
}
