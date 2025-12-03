import { useEffect, useState } from 'react';
import { Plugin, PluginProps } from '@shared/types';
import { Card, Button } from '@shared/ui';

const AnalyticsPlugin: Plugin = ({ context }: PluginProps) => {
  const [events, setEvents] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    uniqueUsers: 156,
    avgSessionDuration: '4m 32s',
    bounceRate: '32.5%',
  });

  useEffect(() => {
    console.log('[Analytics] Plugin mounted');

    // Listen for all events to track analytics
    const handleEvent = (data: any) => {
      const eventLog = {
        id: Date.now(),
        type: 'custom',
        data,
        timestamp: new Date().toISOString(),
      };

      setEvents((prev) => [eventLog, ...prev.slice(0, 19)]); // Keep last 20 events
      setStats((prev) => ({ ...prev, totalEvents: prev.totalEvents + 1 }));
    };

    // Subscribe to various events
    context.eventBus.on('dashboard:action', handleEvent);
    context.eventBus.on('plugin:ready', handleEvent);
    context.eventBus.on('user:action', handleEvent);

    // Emit ready event
    context.eventBus.emit('plugin:ready', { id: 'analytics' });

    return () => {
      console.log('[Analytics] Plugin unmounted');
      context.eventBus.off('dashboard:action', handleEvent);
      context.eventBus.off('plugin:ready', handleEvent);
      context.eventBus.off('user:action', handleEvent);
    };
  }, [context]);

  const handleClearEvents = () => {
    setEvents([]);
    setStats((prev) => ({ ...prev, totalEvents: 0 }));
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(events, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-${new Date().toISOString()}.json`;
    link.click();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Track and analyze plugin events</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={handleClearEvents}>
            Clear Events
          </Button>
          <Button variant="primary" onClick={handleExportData}>
            Export Data
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Total Events</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalEvents}</p>
          </div>
        </Card>
        <Card>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Unique Users</p>
            <p className="text-3xl font-bold text-gray-900">{stats.uniqueUsers}</p>
          </div>
        </Card>
        <Card>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Avg Session Duration</p>
            <p className="text-3xl font-bold text-gray-900">{stats.avgSessionDuration}</p>
          </div>
        </Card>
        <Card>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Bounce Rate</p>
            <p className="text-3xl font-bold text-gray-900">{stats.bounceRate}</p>
          </div>
        </Card>
      </div>

      {/* Event Stream */}
      <Card title="Event Stream" subtitle="Real-time event monitoring">
        <div className="space-y-3">
          {events.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No events captured yet</p>
              <p className="text-sm mt-2">Interact with other plugins to see events here</p>
            </div>
          ) : (
            events.map((event) => (
              <div
                key={event.id}
                className="p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                        {event.type}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <pre className="mt-2 text-sm text-gray-700 overflow-x-auto">
                      {JSON.stringify(event.data, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Chart Placeholder */}
      <Card title="Event Timeline" subtitle="Visual representation of events over time">
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center text-gray-500">
            <p className="text-lg">📊</p>
            <p className="mt-2">Chart visualization would go here</p>
            <p className="text-sm mt-1">Integration with charting library (e.g., Chart.js, Recharts)</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AnalyticsPlugin;
