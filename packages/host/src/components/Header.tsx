import { useAppStore } from '../store/appStore';
import { usePluginStore } from '../store/pluginStore';

function Header() {
  const { user, theme, setTheme } = useAppStore();
  const { activePluginId, getPlugin } = usePluginStore();

  const activePlugin = activePluginId ? getPlugin(activePluginId) : null;

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Active Plugin Info */}
        <div>
          {activePlugin ? (
            <>
              <h2 className="text-xl font-semibold text-gray-900">
                {activePlugin.manifest.name}
              </h2>
              <p className="text-sm text-gray-600">{activePlugin.manifest.description}</p>
            </>
          ) : (
            <h2 className="text-xl font-semibold text-gray-900">Welcome</h2>
          )}
        </div>

        {/* User Info & Actions */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="Toggle theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {/* User Menu */}
          {user && (
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                <div className="text-xs text-gray-600">{user.role}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
