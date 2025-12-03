# React Plugin Architecture with Module Federation

A production-ready, plugin-based architecture for React applications using Module Federation, enabling independent development, deployment, and runtime loading of features.

## 🏗️ Architecture Overview

This project implements a micro-frontend architecture where:

- **Host Shell**: Core platform that manages plugin lifecycle
- **Plugins**: Independent, self-contained features loaded dynamically
- **Shared Packages**: Common types, utilities, and UI components
- **Loose Coupling**: Plugins communicate via Event Bus, no direct dependencies

## 🚀 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool with Module Federation
- **Zustand** - State management
- **React Query** - Data fetching & caching
- **shadcn/ui** - UI component library
- **Tailwind CSS** - Styling
- **pnpm** - Package management

## 📦 Project Structure

```
react-plugin-architecture/
├── packages/
│   ├── host/              # Host shell application
│   │   ├── src/
│   │   │   ├── core/      # Core services (EventBus, PluginLoader)
│   │   │   ├── store/     # Zustand stores
│   │   │   ├── App.tsx    # Main application component
│   │   │   └── main.tsx   # Entry point
│   │   └── vite.config.ts # Module Federation config
│   └── shared/
│       ├── types/         # Shared TypeScript types
│       └── ui/            # Shared UI components
├── plugins/
│   ├── dashboard/         # Dashboard plugin
│   ├── analytics/         # Analytics plugin
│   └── settings/          # Settings plugin
└── pnpm-workspace.yaml    # Monorepo configuration
```

## 🎯 Key Features

### 1. Independent Build & Deployment
Each plugin is a separate package that can be built and deployed independently:

```bash
# Build single plugin
pnpm --filter @plugin/dashboard build

# Deploy to CDN
# Upload dist/ folder to your CDN
```

### 2. Dynamic Plugin Loading
Plugins are loaded at runtime from remote URLs:

```typescript
await loadPlugin('dashboard', {
  url: 'https://cdn.example.com/plugins/dashboard/remoteEntry.js',
  scope: 'dashboard',
  module: './Plugin'
});
```

### 3. Loose Coupling via Event Bus
Plugins communicate through events, not direct imports:

```typescript
// Plugin A emits event
eventBus.emit('user:profile-updated', { userId: 123 });

// Plugin B listens
eventBus.on('user:profile-updated', (data) => {
  console.log('User updated:', data.userId);
});
```

### 4. Shared Dependencies
React, Zustand, React Query, and other core libraries are shared as singletons:

```javascript
shared: {
  react: { singleton: true, requiredVersion: '^18.2.0' },
  'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
  zustand: { singleton: true },
  '@tanstack/react-query': { singleton: true }
}
```

## 🛠️ Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 8

### Installation

```bash
# Install all dependencies
pnpm install

# Build shared packages
pnpm build:shared
```

### Development

```bash
# Start all services (host + all plugins)
pnpm dev
```

This starts:
- Host: http://localhost:3000
- Dashboard Plugin: http://localhost:3001
- Analytics Plugin: http://localhost:3002
- Settings Plugin: http://localhost:3003

### Building for Production

```bash
# Build all packages
pnpm build

# Build specific plugin
pnpm --filter @plugin/dashboard build
```

## 🔌 Creating a New Plugin

1. **Create plugin structure:**

```bash
mkdir -p plugins/my-plugin/src
cd plugins/my-plugin
```

2. **Add package.json:**

```json
{
  "name": "@plugin/my-plugin",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port 3004",
    "build": "tsc && vite build"
  },
  "dependencies": {
    "@shared/types": "workspace:*",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@originjs/vite-plugin-federation": "^1.3.5",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.8"
  }
}
```

3. **Add vite.config.ts with Module Federation:**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'myPlugin',
      filename: 'remoteEntry.js',
      exposes: {
        './Plugin': './src/Plugin.tsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
});
```

4. **Create Plugin.tsx:**

```typescript
import { Plugin, PluginContext } from '@shared/types';
import { useEffect } from 'react';

const MyPlugin: Plugin = ({ context }: { context: PluginContext }) => {
  useEffect(() => {
    // Listen to events
    context.eventBus.on('some-event', handleEvent);

    return () => {
      context.eventBus.off('some-event', handleEvent);
    };
  }, [context]);

  const handleEvent = (data: any) => {
    console.log('Received event:', data);
  };

  return (
    <div>
      <h1>My Plugin</h1>
      <button onClick={() => context.eventBus.emit('my-event', { foo: 'bar' })}>
        Emit Event
      </button>
    </div>
  );
};

export default MyPlugin;
```

5. **Register plugin in Host:**

```typescript
// In host/src/main.tsx or wherever you configure plugins
await loadPlugin('my-plugin', {
  url: 'http://localhost:3004/assets/remoteEntry.js',
  scope: 'myPlugin',
  module: './Plugin',
  metadata: {
    name: 'My Plugin',
    version: '1.0.0',
    description: 'My awesome plugin',
  },
});
```

## 🏛️ Architecture Patterns

### Plugin Communication

**Event Bus Pattern:**
```typescript
// Emit event
context.eventBus.emit('data:updated', { id: 123, value: 'new' });

// Listen to event
context.eventBus.on('data:updated', (data) => {
  // Handle data update
});

// One-time listener
context.eventBus.once('init:complete', () => {
  console.log('Initialization complete');
});

// Remove listener
context.eventBus.off('data:updated', handler);
```

### State Management

**Global State (Zustand):**
```typescript
// In Host
const useAppStore = create((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));

// In Plugin (via context)
const MyPlugin = ({ context }) => {
  const user = context.store((state) => state.user);
  return <div>Welcome, {user?.name}</div>;
};
```

**Plugin-Local State:**
```typescript
// Each plugin can maintain its own state
const useDashboardStore = create((set) => ({
  widgets: [],
  addWidget: (widget) => set((state) => ({
    widgets: [...state.widgets, widget]
  })),
}));
```

### Data Fetching with React Query

```typescript
import { useQuery } from '@tanstack/react-query';

const MyPlugin = ({ context }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['user', context.user?.id],
    queryFn: () => fetchUser(context.user?.id),
  });

  if (isLoading) return <div>Loading...</div>;
  return <div>{data?.name}</div>;
};
```

### Permission System

```typescript
// Define plugin permissions
const dashboardPlugin = {
  metadata: {
    permissions: ['dashboard:view', 'dashboard:edit'],
  },
};

// Check permissions in plugin
const MyPlugin = ({ context }) => {
  const canEdit = context.permissions.includes('dashboard:edit');

  return (
    <div>
      {canEdit && <button>Edit Dashboard</button>}
    </div>
  );
};
```

## 🚀 Deployment

### Plugin Deployment to CDN

1. **Build the plugin:**
```bash
pnpm --filter @plugin/dashboard build
```

2. **Upload to CDN:**
```bash
# Example with AWS S3
aws s3 sync ./plugins/dashboard/dist s3://your-bucket/plugins/dashboard/v1.0.0/

# Example with Cloudflare Pages
wrangler pages publish ./plugins/dashboard/dist --project-name dashboard-plugin
```

3. **Update plugin URL in Host:**
```typescript
loadPlugin('dashboard', {
  url: 'https://cdn.example.com/plugins/dashboard/v1.0.0/remoteEntry.js',
  scope: 'dashboard',
  module: './Plugin',
});
```

### Host Deployment

```bash
# Build host
pnpm build:host

# Deploy to your hosting service
# Example: Vercel, Netlify, AWS Amplify, etc.
```

## 🧪 Testing

### Unit Tests
```bash
# Test specific plugin
pnpm --filter @plugin/dashboard test

# Test all
pnpm -r test
```

### E2E Tests
```bash
# Run E2E tests
pnpm test:e2e
```

## 📊 Monitoring & Observability

The architecture includes built-in monitoring hooks:

```typescript
// Plugin lifecycle events
eventBus.on('plugin:loaded', ({ id, metadata }) => {
  analytics.track('Plugin Loaded', { id, version: metadata.version });
});

eventBus.on('plugin:error', ({ id, error }) => {
  errorTracking.captureException(error, { plugin: id });
});

// Performance monitoring
const PluginWrapper = ({ children, pluginId }) => {
  useEffect(() => {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      analytics.track('Plugin Render Time', { pluginId, duration });
    };
  }, []);

  return children;
};
```

## 🔒 Security Considerations

1. **Plugin Validation:**
   - Validate plugin signatures before loading
   - Implement Content Security Policy (CSP)
   - Sanitize plugin metadata

2. **Permissions:**
   - Implement granular permission system
   - Validate permissions on every API call
   - Audit permission usage

3. **API Security:**
   - Use authentication tokens
   - Implement rate limiting
   - Validate all plugin API calls

## 📚 Additional Resources

- [Module Federation Docs](https://webpack.js.org/concepts/module-federation/)
- [Vite Plugin Federation](https://github.com/originjs/vite-plugin-federation)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/getting-started/introduction)
- [React Query Docs](https://tanstack.com/query/latest)
- [shadcn/ui](https://ui.shadcn.com/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 🙋 Support

For questions or issues:
- Open an issue on GitHub
- Check existing documentation
- Review example plugins

---

Built with ❤️ using React, Module Federation, and modern web technologies.
