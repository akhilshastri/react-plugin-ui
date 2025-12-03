import { useEffect, useState } from 'react';
import { Plugin, PluginProps } from '@shared/types';
import { Card, Button } from '@shared/ui';

const DashboardPlugin: Plugin = ({ context }: PluginProps) => {
  const [widgets, setWidgets] = useState([
    { id: 1, title: 'Total Users', value: '1,234', change: '+12%' },
    { id: 2, title: 'Revenue', value: '$45,678', change: '+8%' },
    { id: 3, title: 'Active Sessions', value: '567', change: '+23%' },
    { id: 4, title: 'Conversion Rate', value: '3.2%', change: '-2%' },
  ]);

  const [recentActivity] = useState([
    { id: 1, user: 'John Doe', action: 'Created new project', time: '2 minutes ago' },
    { id: 2, user: 'Jane Smith', action: 'Updated settings', time: '15 minutes ago' },
    { id: 3, user: 'Bob Johnson', action: 'Uploaded files', time: '1 hour ago' },
    { id: 4, user: 'Alice Brown', action: 'Shared document', time: '2 hours ago' },
  ]);

  useEffect(() => {
    console.log('[Dashboard] Plugin mounted');

    // Listen for events
    context.eventBus.on('data:refresh', handleRefresh);

    // Emit plugin ready event
    context.eventBus.emit('plugin:ready', { id: 'dashboard' });

    return () => {
      console.log('[Dashboard] Plugin unmounted');
      context.eventBus.off('data:refresh', handleRefresh);
    };
  }, [context]);

  const handleRefresh = () => {
    console.log('[Dashboard] Refreshing data...');
    // Simulate data refresh
    setWidgets((prev) =>
      prev.map((w) => ({
        ...w,
        value: Math.floor(Math.random() * 10000).toString(),
      }))
    );
  };

  const handleEmitEvent = () => {
    context.eventBus.emit('dashboard:action', {
      action: 'button-clicked',
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back, {context.user?.name || 'User'}!
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={handleRefresh}>
            Refresh Data
          </Button>
          <Button variant="primary" onClick={handleEmitEvent}>
            Test Event Bus
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {widgets.map((widget) => (
          <Card key={widget.id}>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">{widget.title}</p>
              <p className="text-3xl font-bold text-gray-900">{widget.value}</p>
              <p
                className={`text-sm ${
                  widget.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {widget.change} from last month
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card title="Recent Activity" subtitle="Latest user actions">
        <div className="space-y-4">
          {recentActivity.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                  {activity.user.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{activity.user}</p>
                  <p className="text-sm text-gray-600">{activity.action}</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Plugin Info */}
      <Card title="Plugin Information">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Plugin ID:</span>
            <span className="font-medium">dashboard</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">User ID:</span>
            <span className="font-medium">{context.user?.id || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Permissions:</span>
            <span className="font-medium">{context.permissions.join(', ')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Active Events:</span>
            <span className="font-medium">{context.eventBus.getEvents().length}</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPlugin;
