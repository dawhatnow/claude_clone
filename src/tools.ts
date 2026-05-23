import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import type { FunctionDeclaration } from "@google/genai";
import { Type } from "@google/genai";

export type ToolResult = string;

export const toolDefinitions: FunctionDeclaration[] = [
  {
    name: "read_file",
    description: "Read the contents of a file at the given path.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "Absolute or relative file path" },
      },
      required: ["path"],
    },
  },
  {
    name: "list_files",
    description: "List files and directories at a given path.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: {
          type: Type.STRING,
          description: "Directory path to list (defaults to current directory)",
        },
      },
    },
  },
  {
    name: "write_file",
    description: "Write content to a file, creating it if it doesn't exist.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "File path to write to" },
        content: { type: Type.STRING, description: "Content to write" },
      },
      required: ["path", "content"],
    },
  },
  {
    name: "bash",
    description:
      "Run a shell command and return its output. Avoid long-running commands.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        command: { type: Type.STRING, description: "Shell command to run" },
      },
      required: ["command"],
    },
  },
];

export function executeTool(
  name: string,
  input: Record<string, string>
): ToolResult {
  try {
    switch (name) {
      case "read_file": {
        return fs.readFileSync(input.path, "utf-8");
      }
      case "list_files": {
        const dir = input.path || ".";
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        return entries
          .map((e) => (e.isDirectory() ? `${e.name}/` : e.name))
          .join("\n");
      }
      case "write_file": {
        const dir = path.dirname(input.path);
        if (dir && dir !== ".") fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(input.path, input.content, "utf-8");
        return `Written to ${input.path}`;
      }
      case "bash": {
        const output = execSync(input.command, {
          encoding: "utf-8",
          timeout: 10000,
          stdio: ["pipe", "pipe", "pipe"],
        });
        return output || "(no output)";
      }
      default:
        return `Unknown tool: ${name}`;
    }
  } catch (err) {
    return `Error: ${err instanceof Error ? err.message : String(err)}`;
  }
}
