# Architecture Documentation

## Overview

This project implements a plugin-based micro-frontend architecture using Module Federation. The architecture enables independent development, deployment, and runtime loading of features while maintaining loose coupling between components.

## Core Principles

### 1. Independent Deployment
- Each plugin is a separate package with its own build pipeline
- Plugins can be deployed to CDN independently
- Host application loads plugins at runtime from remote URLs
- Zero downtime updates for individual plugins

### 2. Loose Coupling
- No direct imports between plugins
- Communication via Event Bus (pub/sub pattern)
- Shared dependencies managed as singletons
- Well-defined contracts through TypeScript interfaces

### 3. Platform-Driven Shell
- Host application controls plugin lifecycle
- Centralized state management (Zustand)
- Shared React Query client for data fetching
- Common UI components library (shadcn/ui)

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Host Shell                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Core Services                                        │  │
│  │  - Event Bus                                          │  │
│  │  - Plugin Loader                                      │  │
│  │  - State Management (Zustand)                         │  │
│  │  - Query Client (React Query)                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐              │
│  │ Dashboard │  │ Analytics │  │ Settings  │              │
│  │  Plugin   │  │  Plugin   │  │  Plugin   │  ... more    │
│  └───────────┘  └───────────┘  └───────────┘              │
└─────────────────────────────────────────────────────────────┘
         │                 │                │
         └─────────────────┴────────────────┘
                          │
                 Shared Dependencies
                 (React, Zustand, etc.)
```

## Component Details

### Host Shell (`packages/host`)

**Responsibilities:**
- Initialize application
- Load plugins from remote URLs
- Manage plugin lifecycle (register, load, unload)
- Provide core services to plugins
- Handle routing and navigation
- Manage global state

**Key Files:**
- `src/core/EventBus.ts` - Event-driven communication
- `src/core/PluginLoader.ts` - Dynamic plugin loading with Module Federation
- `src/store/pluginStore.ts` - Plugin registration and status
- `src/store/appStore.ts` - Global application state
- `src/App.tsx` - Main application component

**Module Federation Config:**
```typescript
{
  name: 'host',
  remotes: {}, // Dynamic loading, not static
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    zustand: { singleton: true },
    '@tanstack/react-query': { singleton: true }
  }
}
```

### Plugins (`plugins/*`)

**Responsibilities:**
- Implement specific feature/domain
- Consume platform services via PluginContext
- Emit and listen to events
- Manage plugin-local state
- Render UI components

**Plugin Structure:**
```
plugin-name/
├── src/
│   └── Plugin.tsx          # Main plugin component
├── package.json            # Dependencies & scripts
├── vite.config.ts          # Module Federation config
└── tsconfig.json           # TypeScript config
```

**Module Federation Config:**
```typescript
{
  name: 'pluginName',
  filename: 'remoteEntry.js',
  exposes: {
    './Plugin': './src/Plugin.tsx'
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true }
  }
}
```

### Shared Packages (`packages/shared/*`)

#### Types (`@shared/types`)
- TypeScript type definitions
- Plugin interfaces and contracts
- Common data structures
- Event type definitions

#### UI Components (`@shared/ui`)
- Reusable UI components
- Based on shadcn/ui patterns
- Consistent styling with Tailwind
- Components: Button, Card, Input, Spinner, etc.

## Communication Patterns

### Event Bus

**Pattern:** Pub/Sub

**Usage:**
```typescript
// Emit event
context.eventBus.emit('user:login', { userId: '123' });

// Listen to event
context.eventBus.on('user:login', (data) => {
  console.log('User logged in:', data.userId);
});

// One-time listener
context.eventBus.once('app:init', () => {
  console.log('App initialized');
});

// Remove listener
context.eventBus.off('user:login', handler);
```

**Best Practices:**
- Use namespaced event names (e.g., `plugin:action`)
- Document all emitted events
- Clean up listeners on unmount
- Handle errors in event handlers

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
  return <div>{user?.name}</div>;
};
```

**Plugin-Local State:**
```typescript
// Each plugin maintains its own state
const usePluginStore = create((set) => ({
  data: [],
  setData: (data) => set({ data }),
}));
```

### Data Fetching

**React Query (via context):**
```typescript
const MyPlugin = ({ context }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => fetch('/api/users').then(r => r.json()),
  });

  if (isLoading) return <Spinner />;
  return <div>{data.map(...)}</div>;
};
```

## Plugin Lifecycle

```
1. Registration
   ↓
   Host registers plugin metadata in store

2. Loading
   ↓
   PluginLoader fetches remote script
   ↓
   Module Federation initializes shared scope
   ↓
   Plugin module is imported

3. Mounting
   ↓
   Plugin component receives PluginContext
   ↓
   Plugin subscribes to events
   ↓
   Plugin emits 'plugin:ready' event

4. Active
   ↓
   Plugin renders and responds to events
   ↓
   User interactions trigger events

5. Unmounting
   ↓
   Plugin cleans up event listeners
   ↓
   Component unmounts

6. Unloading (optional)
   ↓
   Plugin is removed from memory
```

## Plugin Context

Every plugin receives a `PluginContext` with:

```typescript
interface PluginContext {
  // Core services
  eventBus: EventBus;
  store: UseBoundStore<StoreApi<any>>;
  queryClient: QueryClient;

  // User & permissions
  user?: User;
  permissions: string[];

  // Navigation
  navigate: (path: string) => void;

  // Optional extensions
  api?: ApiClient;
  logger?: Logger;
}
```

## Build & Deployment Flow

### Development
```bash
# Start all services
pnpm dev

# Services run on:
# - Host: http://localhost:3000
# - Dashboard: http://localhost:3001
# - Analytics: http://localhost:3002
# - Settings: http://localhost:3003
```

### Production Build
```bash
# Build all packages
pnpm build

# Or build individually
pnpm --filter @plugin/dashboard build
```

### Deployment

1. **Build Plugin:**
   ```bash
   cd plugins/dashboard
   pnpm build
   ```

2. **Upload to CDN:**
   ```bash
   aws s3 sync ./dist s3://cdn.example.com/plugins/dashboard/v1.0.0/
   ```

3. **Update Host Config:**
   ```typescript
   {
     id: 'dashboard',
     url: 'https://cdn.example.com/plugins/dashboard/v1.0.0/remoteEntry.js',
     scope: 'dashboard',
     module: './Plugin'
   }
   ```

## Security Considerations

### Plugin Isolation
- Plugins run in same JavaScript context (limitation of Module Federation)
- Use permissions system to restrict plugin capabilities
- Validate all plugin inputs

### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy"
      content="script-src 'self' https://cdn.example.com;">
```

### API Security
- Use authentication tokens
- Implement rate limiting
- Validate plugin API calls
- Audit permission usage

## Performance Optimization

### Code Splitting
- Plugins loaded on-demand
- Shared dependencies loaded once
- Route-based code splitting within plugins

### Caching
- CDN caching for plugin bundles
- React Query caching for API calls
- LocalStorage for plugin settings

### Bundle Size
- Shared singleton dependencies
- Tree-shaking in production builds
- Minification enabled

## Testing Strategy

### Unit Tests
- Test plugin components in isolation
- Mock PluginContext
- Test event handlers

### Integration Tests
- Test plugin loading
- Test event communication
- Test state management

### E2E Tests
- Test full user workflows
- Test plugin interactions
- Test error scenarios

## Monitoring & Debugging

### Plugin Events
```typescript
eventBus.on('plugin:loaded', ({ id, metadata }) => {
  console.log(`Plugin ${id} loaded`, metadata);
});

eventBus.on('plugin:error', ({ id, error }) => {
  errorTracking.capture(error, { plugin: id });
});
```

### Performance Monitoring
```typescript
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

### Debugging Tools
- React DevTools for component inspection
- Redux DevTools (compatible with Zustand)
- Network tab for plugin loading
- `window.pluginLoader` for runtime debugging

## Future Enhancements

1. **Plugin Marketplace**
   - Registry of available plugins
   - Version management
   - Automatic updates

2. **Enhanced Permissions**
   - Granular permission system
   - Plugin sandboxing
   - Resource quotas

3. **Developer Tools**
   - Plugin development CLI
   - Hot reload for plugins
   - Plugin testing framework

4. **Advanced Features**
   - Plugin dependencies
   - Plugin APIs (plugin-to-plugin)
   - Shared widget system
   - Multi-tenant support

## References

- [Module Federation Docs](https://webpack.js.org/concepts/module-federation/)
- [Vite Plugin Federation](https://github.com/originjs/vite-plugin-federation)
- [Micro-Frontend Patterns](https://martinfowler.com/articles/micro-frontends.html)
