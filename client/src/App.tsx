import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AIAssistant } from './components/AIAssistant/AIAssistant';
import { LayerControls } from './components/LayerControls/LayerControls';
import { MapView } from './components/MapView/MapView';
import { NewsSidebar } from './components/NewsSidebar/NewsSidebar';
import { StatusBar } from './components/UI/StatusBar';
import { TopBar } from './components/UI/TopBar';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('World Monitor crashed:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-base p-8 text-center">
          <h1 className="panel-title text-xl text-sev-high">SYSTEM FAULT</h1>
          <p className="max-w-md text-xs leading-relaxed text-secondary">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="border border-accent px-4 py-1.5 text-xs text-accent transition-colors hover:bg-accent hover:text-base"
          >
            RESTART CONSOLE
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Shell() {
  useKeyboardShortcuts();

  return (
    <div className="hud-overlay flex h-full flex-col">
      <div className="cyber-background" aria-hidden />
      <div className="cyber-grid" aria-hidden />
      <TopBar />
      <main className="relative flex-1 overflow-hidden">
        <MapView />
        <LayerControls />
        <NewsSidebar />
        <AIAssistant />
      </main>
      <StatusBar />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Shell />
    </ErrorBoundary>
  );
}
