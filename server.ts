import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStoredProjects(): unknown[] | null {
  try {
    if (!fs.existsSync(PROJECTS_FILE)) return null;
    const raw = fs.readFileSync(PROJECTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredProjects(projects: unknown[]) {
  ensureDataDir();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), 'utf-8');
}

/**
 * Normalizes raw Gemini chat exports:
 * - Plain pasted text or Markdown transcripts
 * - Google Takeout / Gemini JSON files (arrays of turns, prompt/response pairs, or nested parts)
 */
function normalizeGeminiChatInput(rawInput: string): {
  transcript: string;
  detectedFormat: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { transcript: '', detectedFormat: 'empty' };
  }

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      const lines: string[] = [];

      const extractTurns = (node: unknown, depth = 0) => {
        if (depth > 8 || node == null) return;
        if (Array.isArray(node)) {
          for (const item of node) extractTurns(item, depth + 1);
          return;
        }
        if (typeof node === 'object') {
          const obj = node as Record<string, unknown>;

          // Common Takeout / Gemini API / chat export shapes
          if (typeof obj.title === 'string' && depth <= 2) {
            lines.push(`Conversation Title: ${obj.title}`);
          }
          if (typeof obj.prompt === 'string' && typeof obj.response === 'string') {
            lines.push(`User: ${obj.prompt}\nGemini: ${obj.response}`);
            return;
          }
          if (typeof obj.role === 'string' && Array.isArray(obj.parts)) {
            const textParts = obj.parts
              .map((p) => (p && typeof p === 'object' && 'text' in p ? String((p as { text: unknown }).text) : ''))
              .filter(Boolean)
              .join('\n');
            if (textParts) {
              lines.push(`${obj.role}: ${textParts}`);
              return;
            }
          }
          if (typeof obj.role === 'string' && typeof obj.content === 'string') {
            lines.push(`${obj.role}: ${obj.content}`);
            return;
          }
          if (typeof obj.author === 'string' && typeof obj.text === 'string') {
            lines.push(`${obj.author}: ${obj.text}`);
            return;
          }
          if (typeof obj.text === 'string' && Object.keys(obj).length <= 4) {
            lines.push(obj.text);
            return;
          }

          for (const val of Object.values(obj)) {
            if (typeof val === 'object' && val !== null) {
              extractTurns(val, depth + 1);
            }
          }
        }
      };

      extractTurns(parsed);

      if (lines.length > 0) {
        return {
          transcript: lines.join('\n\n'),
          detectedFormat: 'Gemini JSON Export',
        };
      }
    } catch {
      // Fall back to treating as plain text
    }
  }

  return {
    transcript: trimmed,
    detectedFormat: 'Chat Transcript / Text',
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const PROJECT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Concise, descriptive title for the project.',
    },
    category: {
      type: Type.STRING,
      description: 'Domain or discipline (e.g., Woodworking, Electronics, Chemistry, Software, Robotics).',
    },
    summary: {
      type: Type.STRING,
      description: '2-3 sentence summary of what the project builds or investigates.',
    },
    execution: {
      type: Type.OBJECT,
      properties: {
        overview: {
          type: Type.STRING,
          description: 'High-level summary of how the project will be executed end-to-end.',
        },
        materials: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of required tools, components, ingredients, or software dependencies.',
        },
        steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phase: { type: Type.STRING, description: 'Stage name such as Preparation, Assembly, Testing.' },
              title: { type: Type.STRING, description: 'Actionable step title.' },
              duration: { type: Type.STRING, description: 'Estimated time or effort (e.g., 45 mins, 2 hours).' },
              details: { type: Type.STRING, description: 'Clear practical instructions for executing this step.' },
            },
            required: ['phase', 'title', 'duration', 'details'],
          },
        },
      },
      required: ['overview', 'materials', 'steps'],
    },
    risks: {
      type: Type.OBJECT,
      properties: {
        overview: {
          type: Type.STRING,
          description: 'Summary of the main failure modes, safety hazards, or pitfalls in this project.',
        },
        items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short name of the failure mode or risk.' },
              severity: {
                type: Type.STRING,
                description: 'Must be exactly one of: High, Moderate, Watch Out.',
              },
              whatGoesWrong: {
                type: Type.STRING,
                description: 'Detailed explanation of what fails and why it happens.',
              },
              earlyWarningSigns: {
                type: Type.STRING,
                description: 'Observable symptoms before total failure occurs.',
              },
              preventionAndFix: {
                type: Type.STRING,
                description: 'Concrete preventative action and how to recover if it occurs.',
              },
            },
            required: ['title', 'severity', 'whatGoesWrong', 'earlyWarningSigns', 'preventionAndFix'],
          },
        },
      },
      required: ['overview', 'items'],
    },
    science: {
      type: Type.OBJECT,
      properties: {
        overview: {
          type: Type.STRING,
          description: 'Clear summary of the scientific, engineering, or mathematical principles governing this project.',
        },
        principles: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Name of the scientific or engineering principle.' },
              explanation: { type: Type.STRING, description: 'Clear explanation connecting theory to this project.' },
            },
            required: ['title', 'explanation'],
          },
        },
        mechanismChain: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              stage: { type: Type.STRING, description: 'Stage name in the underlying process.' },
              mechanism: { type: Type.STRING, description: 'Physical, chemical, biological, or logical mechanism occurring.' },
              effect: { type: Type.STRING, description: 'Resulting observable outcome in the project.' },
            },
            required: ['stage', 'mechanism', 'effect'],
          },
        },
        keyVariables: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              symbol: { type: Type.STRING, description: 'Short variable symbol or formula tag (e.g., ΔT, pH, Re).' },
              name: { type: Type.STRING, description: 'Full parameter name.' },
              unit: { type: Type.STRING, description: 'Unit of measurement (e.g., °C, bar, m/s, unitless).' },
              role: { type: Type.STRING, description: 'How this variable influences performance or safety.' },
            },
            required: ['symbol', 'name', 'unit', 'role'],
          },
        },
      },
      required: ['overview', 'principles', 'mechanismChain', 'keyVariables'],
    },
  },
  required: ['title', 'category', 'summary', 'execution', 'risks', 'science'],
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/projects', (_req, res) => {
    const stored = readStoredProjects();
    res.json({ projects: stored });
  });

  app.put('/api/projects', (req, res) => {
    const { projects } = req.body ?? {};
    if (!Array.isArray(projects)) {
      res.status(400).json({ error: 'Expected projects array.' });
      return;
    }
    try {
      writeStoredProjects(projects);
      res.json({ ok: true, count: projects.length });
    } catch (err) {
      console.error('Failed to write projects:', err);
      res.status(500).json({ error: 'Could not save projects on server.' });
    }
  });

  app.post('/api/import-gemini-chat', async (req, res) => {
    try {
      const { rawText, fileName, existingProject, mode } = req.body ?? {};
      if (typeof rawText !== 'string' || !rawText.trim()) {
        res.status(400).json({ error: 'Please paste a Gemini conversation or upload a chat export file.' });
        return;
      }

      const { transcript, detectedFormat } = normalizeGeminiChatInput(rawText);
      if (!transcript) {
        res.status(400).json({ error: 'No readable conversation text was found in the provided input.' });
        return;
      }

      // Truncate safely if an enormous multi-megabyte Takeout dump is uploaded
      const maxChars = 120000;
      const clippedTranscript =
        transcript.length > maxChars
          ? `${transcript.slice(0, maxChars)}\n\n[Transcript truncated at ${maxChars} characters]`
          : transcript;

      const ai = getGeminiClient();

      const mergeContext =
        mode === 'enrich' && existingProject
          ? `\nYou are UPDATING and ENRICHING an existing project. Preserve accurate existing details while integrating new steps, pitfalls, and scientific explanations from the chat transcript.\nExisting project JSON:\n${JSON.stringify(existingProject)}\n`
          : '';

      const systemInstruction = [
        'You are a meticulous engineering and scientific project archivist.',
        'Convert the user’s Gemini chat conversation into a single well-structured project record divided cleanly into three sections:',
        '1) execution: How the project will be done (clear materials list + ordered practical steps with phases, durations, and actionable details).',
        '2) risks: What to look out for that can go wrong (concrete failure modes, severity strictly "High", "Moderate", or "Watch Out", early warning signs, and prevention/fix).',
        '3) science: Explaining the process and science behind the project (underlying principles, cause-mechanism-effect stages, and key governing variables with units).',
        'Ground every detail in the provided chat transcript. Where the chat implies an obvious scientific principle or safety pitfall directly tied to the project, articulate it clearly without inventing unrelated fluff.',
      ].join(' ');

      const prompt = `${mergeContext}Source format: ${detectedFormat}${fileName ? ` (${fileName})` : ''}\n\nConversation transcript:\n---\n${clippedTranscript}\n---`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: PROJECT_RESPONSE_SCHEMA,
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Gemini returned an empty response while structuring the chat.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({
        project: parsed,
        detectedFormat,
        excerpt: clippedTranscript.slice(0, 1200),
      });
    } catch (err: unknown) {
      console.error('Error in /api/import-gemini-chat:', err);
      const message = err instanceof Error ? err.message : 'Failed to process Gemini chat data.';
      const status =
        message.includes('API_KEY_INVALID') || message.includes('not configured')
          ? 400
          : message.includes('PERMISSION_DENIED')
            ? 403
            : message.includes('RESOURCE_EXHAUSTED')
              ? 429
              : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fieldbook server listening on http://localhost:${PORT}`);
  });
}

createServer();
