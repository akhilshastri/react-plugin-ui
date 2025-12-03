import { usePluginStore } from '../store/pluginStore';

function Sidebar() {
  const { plugins, activePluginId, setActivePlugin } = usePluginStore();

  const pluginList = Array.from(plugins.values()).filter((p) => p.status === 'loaded');

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">Plugin Platform</h1>
        <p className="text-sm text-gray-400 mt-1">Modular Architecture</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {pluginList.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p className="text-sm">No plugins loaded</p>
          </div>
        ) : (
          pluginList.map((plugin) => (
            <button
              key={plugin.id}
              onClick={() => setActivePlugin(plugin.id)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                activePluginId === plugin.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <div className="font-medium">{plugin.manifest.name}</div>
              <div className="text-xs opacity-75 mt-1">{plugin.manifest.description}</div>
            </button>
          ))
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="text-xs text-gray-400">
          <div className="flex justify-between mb-1">
            <span>Plugins:</span>
            <span>{pluginList.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Version:</span>
            <span>1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
