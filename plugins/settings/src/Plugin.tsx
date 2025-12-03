import { useEffect, useState } from 'react';
import { Plugin, PluginProps } from '@shared/types';
import { Card, Button, Input } from '@shared/ui';

interface Settings {
  notifications: boolean;
  emailAlerts: boolean;
  darkMode: boolean;
  language: string;
  timezone: string;
}

const SettingsPlugin: Plugin = ({ context }: PluginProps) => {
  const [settings, setSettings] = useState<Settings>({
    notifications: true,
    emailAlerts: false,
    darkMode: false,
    language: 'en',
    timezone: 'UTC',
  });

  const [userProfile, setUserProfile] = useState({
    name: context.user?.name || '',
    email: context.user?.email || '',
    role: context.user?.role || '',
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    console.log('[Settings] Plugin mounted');

    // Load settings from localStorage
    const savedSettings = localStorage.getItem('app-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }

    // Emit ready event
    context.eventBus.emit('plugin:ready', { id: 'settings' });

    return () => {
      console.log('[Settings] Plugin unmounted');
    };
  }, [context]);

  const handleSettingChange = (key: keyof Settings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSaveSettings = () => {
    localStorage.setItem('app-settings', JSON.stringify(settings));
    setSaved(true);

    // Emit settings changed event
    context.eventBus.emit('settings:changed', settings);

    // Apply theme change if needed
    if (settings.darkMode) {
      context.store.setState({ theme: 'dark' });
    } else {
      context.store.setState({ theme: 'light' });
    }

    setTimeout(() => setSaved(false), 3000);
  };

  const handleProfileChange = (key: string, value: string) => {
    setUserProfile((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleResetSettings = () => {
    const defaultSettings: Settings = {
      notifications: true,
      emailAlerts: false,
      darkMode: false,
      language: 'en',
      timezone: 'UTC',
    };
    setSettings(defaultSettings);
    setSaved(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Manage your application preferences</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={handleResetSettings}>
            Reset to Defaults
          </Button>
          <Button variant="primary" onClick={handleSaveSettings}>
            {saved ? '✓ Saved!' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* User Profile */}
      <Card title="User Profile" subtitle="Update your personal information">
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={userProfile.name}
            onChange={(e) => handleProfileChange('name', e.target.value)}
            placeholder="Enter your name"
          />
          <Input
            label="Email Address"
            type="email"
            value={userProfile.email}
            onChange={(e) => handleProfileChange('email', e.target.value)}
            placeholder="Enter your email"
          />
          <Input
            label="Role"
            value={userProfile.role}
            disabled
            helperText="Contact your administrator to change your role"
          />
        </div>
      </Card>

      {/* Notifications */}
      <Card title="Notifications" subtitle="Configure notification preferences">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Push Notifications</p>
              <p className="text-sm text-gray-600">Receive push notifications in your browser</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Email Alerts</p>
              <p className="text-sm text-gray-600">Receive important updates via email</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailAlerts}
                onChange={(e) => handleSettingChange('emailAlerts', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </Card>

      {/* Appearance */}
      <Card title="Appearance" subtitle="Customize the look and feel">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Dark Mode</p>
              <p className="text-sm text-gray-600">Use dark theme for the interface</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(e) => handleSettingChange('darkMode', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select
              value={settings.language}
              onChange={(e) => handleSettingChange('language', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="ja">Japanese</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select
              value={settings.timezone}
              onChange={(e) => handleSettingChange('timezone', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
              <option value="Europe/London">London</option>
              <option value="Europe/Paris">Paris</option>
              <option value="Asia/Tokyo">Tokyo</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Plugin Info */}
      <Card title="Plugin Configuration">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Settings Plugin Version:</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Last Saved:</span>
            <span className="font-medium">
              {saved ? 'Just now' : 'Not saved'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Storage Used:</span>
            <span className="font-medium">
              {new Blob([JSON.stringify(settings)]).size} bytes
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPlugin;
