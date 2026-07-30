import { useMapStore } from '../../store/mapStore';

/** Central show/hide switches for the three dockable side panels. */
export function PanelToggleBar() {
  const layerPanelOpen = useMapStore((s) => s.ui.layerPanelOpen);
  const sidebarOpen = useMapStore((s) => s.ui.sidebarOpen);
  const assistantOpen = useMapStore((s) => s.ui.assistantOpen);
  const setLayerPanelOpen = useMapStore((s) => s.setLayerPanelOpen);
  const setSidebarOpen = useMapStore((s) => s.setSidebarOpen);
  const setAssistantOpen = useMapStore((s) => s.setAssistantOpen);

  // News and the assistant share the same screen column, so opening one
  // closes the other — mirrors the behaviour of their own panel buttons.
  const items = [
    { label: 'LAYERS', active: layerPanelOpen, onClick: () => setLayerPanelOpen(!layerPanelOpen) },
    {
      label: 'NEWS',
      active: sidebarOpen,
      onClick: () => {
        if (sidebarOpen) {
          setSidebarOpen(false);
        } else {
          setAssistantOpen(false);
          setSidebarOpen(true);
        }
      },
    },
    {
      label: 'AI',
      active: assistantOpen,
      onClick: () => {
        if (assistantOpen) {
          setAssistantOpen(false);
        } else {
          setSidebarOpen(false);
          setAssistantOpen(true);
        }
      },
    },
  ];

  return (
    <div role="group" aria-label="Show or hide panels" className="flex overflow-hidden border border-edge">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={item.onClick}
          aria-pressed={item.active}
          title={`Toggle ${item.label.toLowerCase()} panel`}
          className={`px-[24px] py-[12px] text-[30px] uppercase tracking-widest transition-colors ${
            item.active ? 'bg-accent text-accent-contrast' : 'text-secondary hover:text-accent'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
