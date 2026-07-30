import { LAYERS } from '../data/layerConfig';
import type { ChatContext, MapAction } from '../types';
import { OLLAMA_MODEL, OLLAMA_URL } from '../utils/constants';

export interface OllamaStreamHandlers {
  onToken: (chunk: string) => void;
  onDone: (fullText: string) => void;
  onError: (message: string) => void;
}

const LAYER_LOOKUP = LAYERS.map((l) => ({ id: l.id, name: l.name.toLowerCase() }));

/**
 * Thin client for a local Ollama instance. Streams NDJSON from /api/generate,
 * builds an intelligence-analyst system prompt from live map context, and
 * extracts actionable map commands from the reply.
 */
export class OllamaService {
  private readonly baseUrl: string;

  private readonly model: string;

  constructor(baseUrl = OLLAMA_URL, model = OLLAMA_MODEL) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.model = model;
  }

  /**
   * Lists models installed on the local Ollama instance.
   * Returns null when Ollama is unreachable (vs [] for "running, no models").
   */
  async listModels(): Promise<string[] | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      if (!response.ok) return null;
      const data = (await response.json()) as { models?: Array<{ name?: string }> };
      return (data.models ?? []).map((m) => m.name ?? '').filter((name) => name.length > 0);
    } catch {
      return null;
    }
  }

  private buildPrompt(message: string, context: ChatContext): string {
    return [
      'You are the SPEN AI Assistant, a concise global-intelligence analyst',
      'embedded in a live geospatial dashboard. Answer in 2-4 short sentences.',
      '',
      'LIVE DASHBOARD CONTEXT:',
      `- Active map layers: ${context.activeLayers.length ? context.activeLayers.join(', ') : 'none'}`,
      `- View: ${context.mode}, center lon/lat ${context.center[0].toFixed(1)}/${context.center[1].toFixed(1)}, altitude ${context.heightKm.toLocaleString()} km`,
      `- Tracked now: ${context.stats.flights} flights, ${context.stats.ships} vessels, ${context.stats.satellites} satellites`,
      `- Active conflict zones: ${context.conflictCount}; military tracks: ${context.militaryCount}`,
      context.headlines.length ? `- Recent headlines: ${context.headlines.slice(0, 5).join(' | ')}` : '',
      '',
      'If the user asks to show/hide/toggle a map layer, end your reply with a line exactly like:',
      'ACTIONS: toggleLayer=<layerId>, toggleLayer=<layerId>',
      `Valid layerIds: ${LAYERS.map((l) => l.id).join(', ')}`,
      '',
      `User question: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  /**
   * Removes <think>…</think> reasoning blocks emitted by "thinking" models
   * (qwen3, lfm-thinking, …), including an unterminated block mid-stream.
   */
  static stripThinking(text: string): string {
    return text
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<think>[\s\S]*$/i, '')
      .trim();
  }

  /** Extracts map actions from an "ACTIONS: ..." trailer and strips it from the text. */
  static parseActions(text: string): { clean: string; actions: MapAction[] } {
    const match = text.match(/ACTIONS:\s*(.+)$/im);
    if (!match) return { clean: text.trim(), actions: [] };

    const actions: MapAction[] = [];
    for (const token of match[1].split(',')) {
      const [rawType, rawTarget] = token.split('=').map((s) => s.trim());
      if (rawType === 'toggleLayer' && rawTarget) {
        const layer = LAYERS.find((l) => l.id === rawTarget);
        if (layer) actions.push({ type: 'toggleLayer', target: layer.id, label: `Toggle ${layer.name}` });
      }
    }
    const clean = text.slice(0, match.index).trim();
    return { clean, actions };
  }

  /** Heuristic fallback: infer a layer toggle from free-text when the model omits ACTIONS. */
  static inferActions(message: string): MapAction[] {
    const lower = message.toLowerCase();
    const wantsShow = /(show|display|enable|turn on|highlight|toggle|activate)/.test(lower);
    if (!wantsShow) return [];
    const hits = LAYER_LOOKUP.filter(({ name }) => lower.includes(name)).slice(0, 4);
    return hits.map(({ id, name }) => ({ type: 'toggleLayer', target: id, label: `Toggle ${name}` }));
  }

  async streamMessage(
    message: string,
    context: ChatContext,
    handlers: OllamaStreamHandlers,
    modelOverride?: string,
  ): Promise<void> {
    const model = modelOverride ?? this.model;
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt: this.buildPrompt(message, context),
          stream: true,
          options: { temperature: Number(import.meta.env.VITE_OLLAMA_TEMPERATURE ?? 0.7) },
        }),
      });
    } catch {
      handlers.onError(
        `❌ Can't reach Ollama at ${this.baseUrl}. Start it with "ollama serve" and pull the model: "ollama pull ${model}".`,
      );
      return;
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      if (response.status === 404 || /model.*not found/i.test(detail)) {
        handlers.onError(`❌ Model "${model}" not found. Pull it with: ollama pull ${model}`);
      } else {
        handlers.onError(`❌ Ollama returned ${response.status}. ${detail.slice(0, 160)}`);
      }
      return;
    }

    if (!response.body) {
      handlers.onError('❌ Ollama returned an empty response stream.');
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let full = '';

    try {
      // Ollama streams newline-delimited JSON objects: {"response":"...", "done":false}
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const json = JSON.parse(trimmed);
            if (typeof json.response === 'string' && json.response.length > 0) {
              full += json.response;
              handlers.onToken(json.response);
            }
          } catch {
            /* partial line — ignore */
          }
        }
      }
      handlers.onDone(full.trim());
    } catch {
      handlers.onError('❌ The response stream was interrupted. Please try again.');
    }
  }
}

export const ollamaService = new OllamaService();
