import { Suspense, lazy, useEffect, useState } from 'react';
import { PluginContext } from '@shared/types';
import { usePluginStore } from '../store/pluginStore';
import { pluginLoader } from '../core/PluginLoader';

interface PluginContainerProps {
  context: PluginContext;
}

function PluginContainer({ context }: PluginContainerProps) {
  const { activePluginId, getPlugin } = usePluginStore();
  const [PluginComponent, setPluginComponent] = useState<React.ComponentType<any> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activePluginId) {
      setPluginComponent(null);
      return;
    }

    const loadPluginComponent = async () => {
      try {
        const pluginState = getPlugin(activePluginId);

        if (!pluginState) {
          setError(`Plugin "${activePluginId}" not found`);
          return;
        }

        if (pluginState.status === 'error') {
          setError(pluginState.error || 'Failed to load plugin');
          return;
        }

        if (pluginState.status !== 'loaded') {
          setError('Plugin is not loaded yet');
          return;
        }

        const module = pluginLoader.getPlugin(activePluginId);

        if (!module) {
          setError(`Plugin module "${activePluginId}" not found`);
          return;
        }

        setPluginComponent(() => module.default || module);
        setError(null);
      } catch (err) {
        console.error(`[PluginContainer] Error loading plugin "${activePluginId}":`, err);
        setError(String(err));
      }
    };

    loadPluginComponent();
  }, [activePluginId, getPlugin]);

  if (!activePluginId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <p className="text-lg">No plugin selected</p>
          <p className="text-sm mt-2">Select a plugin from the sidebar to get started</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-red-600 mb-2">⚠️</div>
          <p className="text-lg font-semibold text-gray-900 mb-2">Failed to load plugin</p>
          <p className="text-sm text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Reload Application
          </button>
        </div>
      </div>
    );
  }

  if (!PluginComponent) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading plugin...</p>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <div className="h-full">
        <PluginComponent context={context} />
      </div>
    </Suspense>
  );
}

export default PluginContainer;
