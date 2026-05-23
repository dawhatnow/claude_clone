import React, { useState, useCallback } from "react";
import { Box, Text, useInput, useApp } from "ink";
import TextInput from "ink-text-input";
import { runAgent, AgentMessage, HistoryEntry } from "./agent.js";

// ── individual message renderers ──────────────────────────────────────────────

function UserMsg({ text }: { text: string }) {
  return (
    <Box marginBottom={1}>
      <Text color="cyan" bold>
        you:{" "}
      </Text>
      <Text>{text}</Text>
    </Box>
  );
}

function AssistantMsg({ text }: { text: string }) {
  return (
    <Box marginBottom={1} flexDirection="column">
      <Text color="green" bold>
        claude:
      </Text>
      <Text>{text}</Text>
    </Box>
  );
}

function ToolCallMsg({
  name,
  input,
}: {
  name: string;
  input: Record<string, unknown>;
}) {
  const preview = Object.entries(input)
    .map(([k, v]) => `${k}=${JSON.stringify(v).slice(0, 60)}`)
    .join(" ");
  return (
    <Box marginBottom={0}>
      <Text color="yellow">  ⚡ {name} </Text>
      <Text dimColor>{preview}</Text>
    </Box>
  );
}

function ToolResultMsg({ name, result }: { name: string; result: string }) {
  const lines = result.split("\n").slice(0, 5);
  const truncated = lines.length < result.split("\n").length;
  return (
    <Box marginBottom={1} flexDirection="column">
      <Text color="yellow" dimColor>
        {"  "}↳ {name}:{" "}
      </Text>
      {lines.map((l, i) => (
        <Text key={i} dimColor>
          {"    "}
          {l}
        </Text>
      ))}
      {truncated && <Text dimColor>{"    "}…</Text>}
    </Box>
  );
}

function ErrorMsg({ text }: { text: string }) {
  return (
    <Box marginBottom={1}>
      <Text color="red" bold>
        error:{" "}
      </Text>
      <Text color="red">{text}</Text>
    </Box>
  );
}

// ── main app ──────────────────────────────────────────────────────────────────

export function App() {
  const { exit } = useApp();
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const addMsg = useCallback((msg: AgentMessage) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  const handleSubmit = useCallback(
    async (value: string) => {
      const text = value.trim();
      if (!text || isRunning) return;

      setInputValue("");
      addMsg({ type: "user", text });
      setIsRunning(true);

      try {
        const gen = runAgent(text, history, addMsg);
        for await (const _ of gen) { /* tool loops */ }
      } catch (err) {
        addMsg({
          type: "error",
          text: err instanceof Error ? err.message : String(err),
        });
      } finally {
        setIsRunning(false);
      }
    },
    [isRunning, history, addMsg]
  );

  useInput((_, key) => {
    if (key.ctrl && _.toLowerCase() === "c") exit();
  });

  return (
    <Box flexDirection="column" padding={1}>
      {/* Header */}
      <Box marginBottom={1} borderStyle="round" borderColor="blue" padding={1}>
        <Text color="blue" bold>
          🤖 yo daman wassup twin, how can i help u no cap 💀
        </Text>
        <Text dimColor>  (ctrl+c to quit)</Text>
      </Box>

      {/* Message history */}
      <Box flexDirection="column" marginBottom={1}>
        {messages.map((msg, i) => {
          switch (msg.type) {
            case "user":
              return <UserMsg key={i} text={msg.text} />;
            case "assistant":
              return <AssistantMsg key={i} text={msg.text} />;
            case "tool_call":
              return <ToolCallMsg key={i} name={msg.name} input={msg.input} />;
            case "tool_result":
              return <ToolResultMsg key={i} name={msg.name} result={msg.result} />;
            case "error":
              return <ErrorMsg key={i} text={msg.text} />;
          }
        })}
      </Box>

      {/* Input area */}
      <Box borderStyle="single" borderColor={isRunning ? "yellow" : "white"} padding={1}>
        {isRunning ? (
          <Text color="yellow">⏳ thinking…</Text>
        ) : (
          <Box>
            <Text color="cyan" bold>
              &gt;{" "}
            </Text>
            <TextInput
              value={inputValue}
              onChange={setInputValue}
              onSubmit={handleSubmit}
              placeholder="Ask anything…"
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}
