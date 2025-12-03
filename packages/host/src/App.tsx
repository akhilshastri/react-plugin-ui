import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { eventBus } from './core/EventBus';
import { pluginLoader } from './core/PluginLoader';
import { usePluginStore } from './store/pluginStore';
import { useAppStore } from './store/appStore';
import { PluginContext } from '@shared/types';
import PluginContainer from './components/PluginContainer';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Plugin configuration
const PLUGIN_CONFIG = [
  {
    id: 'dashboard',
    url: 'http://localhost:3001/assets/remoteEntry.js',
    scope: 'dashboard',
    module: './Plugin',
    metadata: {
      name: 'Dashboard',
      version: '1.0.0',
      description: 'Main dashboard with widgets and analytics',
      permissions: ['dashboard:view', 'dashboard:edit'],
    },
  },
  {
    id: 'analytics',
    url: 'http://localhost:3002/assets/remoteEntry.js',
    scope: 'analytics',
    module: './Plugin',
    metadata: {
      name: 'Analytics',
      version: '1.0.0',
      description: 'Analytics and reporting',
      permissions: ['analytics:view'],
    },
  },
  {
    id: 'settings',
    url: 'http://localhost:3003/assets/remoteEntry.js',
    scope: 'settings',
    module: './Plugin',
    metadata: {
      name: 'Settings',
      version: '1.0.0',
      description: 'Application settings and preferences',
      permissions: ['settings:view', 'settings:edit'],
    },
  },
];

function App() {
  const [initialized, setInitialized] = useState(false);
  const { user, theme } = useAppStore();
  const { registerPlugin, updatePluginStatus, activePluginId, setActivePlugin } = usePluginStore();

  useEffect(() => {
    // Initialize app
    const init = async () => {
      console.log('[App] Initializing application...');

      // Set mock user (in production, this would come from auth)
      useAppStore.setState({
        user: {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'admin',
        },
      });

      // Load plugins
      for (const config of PLUGIN_CONFIG) {
        try {
          registerPlugin(config.id, {
            name: config.metadata.name,
            version: config.metadata.version,
            description: config.metadata.description,
            permissions: config.metadata.permissions || [],
          });

          await pluginLoader.loadPlugin(config.id, config);

          updatePluginStatus(config.id, 'loaded');
          console.log(`[App] Plugin "${config.id}" loaded successfully`);
        } catch (error) {
          console.error(`[App] Failed to load plugin "${config.id}":`, error);
          updatePluginStatus(config.id, 'error', String(error));
        }
      }

      // Set default active plugin
      if (!activePluginId) {
        setActivePlugin('dashboard');
      }

      setInitialized(true);
      console.log('[App] Application initialized');
    };

    init();

    // Cleanup
    return () => {
      eventBus.clear();
    };
  }, []);

  // Create plugin context
  const pluginContext: PluginContext = {
    eventBus,
    store: useAppStore,
    queryClient,
    user: user || undefined,
    permissions: user?.role === 'admin' ? ['*'] : [],
    navigate: (path: string) => {
      console.log('[App] Navigate to:', path);
      // In a real app, this would use react-router
    },
  };

  if (!initialized) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className={`app ${theme}`}>
        <div className="flex h-screen bg-gray-50">
          {/* Sidebar */}
          <Sidebar />

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <Header />

            {/* Plugin Container */}
            <main className="flex-1 overflow-auto bg-white">
              <PluginContainer context={pluginContext} />
            </main>
          </div>
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;
