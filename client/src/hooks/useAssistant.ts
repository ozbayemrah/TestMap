import { useCallback, useEffect, useState } from 'react';
import { LAYERS } from '../data/layerConfig';
import { ollamaService, OllamaService } from '../services/ollamaService';
import { getMapRuntime } from '../services/mapRuntime';
import { useMapStore } from '../store/mapStore';
import { useNewsStore } from '../store/newsStore';
import type { ChatContext, ChatMessage, LayerId, MapAction } from '../types';
import { OLLAMA_MODEL } from '../utils/constants';
import { uid } from '../utils/helpers';

const GREETING: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  content:
    'SPEN AI online. I can read the live map — active layers, tracked flights/ships/satellites, and current headlines — and I can toggle layers for you. Try “show all GPS jamming areas” or “what’s active near Ukraine?”.',
  timestamp: new Date().toISOString(),
};

function buildContext(): ChatContext {
  const state = useMapStore.getState();
  const news = useNewsStore.getState();
  const activeLayers = LAYERS.filter((l) => state.layers[l.id].visible).map((l) => l.name);

  let center: [number, number] = [0, 20];
  let heightKm = 25_000;
  const runtime = getMapRuntime();
  if (runtime) {
    try {
      const carto = runtime.viewer.camera.positionCartographic;
      center = [(carto.longitude * 180) / Math.PI, (carto.latitude * 180) / Math.PI];
      heightKm = Math.round(carto.height / 1000);
    } catch {
      /* camera not ready */
    }
  }

  return {
    activeLayers,
    allLayerIds: LAYERS.map((l) => l.id),
    center,
    heightKm,
    mode: state.view.mode,
    conflictCount: state.layers.conflictZones.featureCount,
    militaryCount: state.layers.militaryActivity.featureCount + state.layers.militaryBases.featureCount,
    stats: state.stats,
    headlines: news.articles.slice(0, 6).map((a) => a.title),
  };
}

export function useAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [streaming, setStreaming] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState<string>(OLLAMA_MODEL);
  /** null = not checked yet, false = Ollama unreachable, true = reachable. */
  const [online, setOnline] = useState<boolean | null>(null);
  const toggleLayer = useMapStore((s) => s.setLayerVisible);

  /** Discovers models installed on the local Ollama instance. */
  const refreshModels = useCallback(async () => {
    const list = await ollamaService.listModels();
    setOnline(list !== null);
    const names = list ?? [];
    setModels(names);
    if (names.length > 0) {
      // Keep the configured/selected model when installed (tag-insensitive),
      // otherwise default to the first available model on the system.
      setModel((current) => names.find((n) => n === current || n.startsWith(`${current}:`)) ?? names[0]);
    }
  }, []);

  useEffect(() => {
    void refreshModels();
  }, [refreshModels]);

  const runAction = useCallback(
    (action: MapAction) => {
      if (action.type === 'toggleLayer') {
        // Assistant actions always turn the requested layer ON.
        toggleLayer(action.target as LayerId, true);
      }
    },
    [toggleLayer],
  );

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || streaming) return;

      const userMsg: ChatMessage = { id: uid('u'), role: 'user', content: trimmed, timestamp: new Date().toISOString() };
      const assistantId = uid('a');
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantId, role: 'assistant', content: '', timestamp: new Date().toISOString() },
      ]);
      setStreaming(true);

      const context = buildContext();
      let accumulated = '';

      await ollamaService.streamMessage(trimmed, context, {
        onToken: (chunk) => {
          accumulated += chunk;
          const visible = OllamaService.stripThinking(accumulated);
          const { clean } = OllamaService.parseActions(visible);
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: clean || visible } : m)),
          );
        },
        onDone: (full) => {
          const visible = OllamaService.stripThinking(full);
          const { clean, actions } = OllamaService.parseActions(visible);
          const finalActions = actions.length > 0 ? actions : OllamaService.inferActions(trimmed);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: clean || visible || '…', actions: finalActions.length ? finalActions : undefined }
                : m,
            ),
          );
          setStreaming(false);
        },
        onError: (errMsg) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: errMsg, error: true } : m)),
          );
          setStreaming(false);
        },
      }, model);
    },
    [streaming, model],
  );

  return { messages, streaming, send, runAction, models, model, setModel, online, refreshModels };
}
