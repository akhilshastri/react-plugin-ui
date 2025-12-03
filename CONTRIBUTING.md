# Contributing to React Plugin Architecture

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Keep discussions professional

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 8
- Git

### Setup Development Environment

1. **Fork and clone the repository:**
   ```bash
   git clone https://github.com/your-username/react-plugin-ui.git
   cd react-plugin-ui
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Build shared packages:**
   ```bash
   pnpm build:shared
   ```

4. **Start development servers:**
   ```bash
   pnpm dev
   ```

## Development Workflow

### Creating a New Plugin

1. **Create plugin directory:**
   ```bash
   mkdir -p plugins/my-plugin/src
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
       "@shared/ui": "workspace:*",
       "react": "^18.2.0",
       "react-dom": "^18.2.0"
     }
   }
   ```

3. **Create vite.config.ts with Module Federation**

4. **Implement Plugin.tsx**

5. **Register in host application**

### Making Changes

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make your changes:**
   - Follow existing code style
   - Add TypeScript types
   - Include comments for complex logic

3. **Test your changes:**
   ```bash
   pnpm type-check
   pnpm build
   pnpm dev
   ```

4. **Commit your changes:**
   ```bash
   git add .
   git commit -m "feat: add my feature"
   ```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define interfaces for all props
- Avoid `any` types
- Use strict mode

**Good:**
```typescript
interface PluginProps {
  context: PluginContext;
}

const MyPlugin: Plugin = ({ context }: PluginProps) => {
  // ...
};
```

**Bad:**
```typescript
const MyPlugin = (props: any) => {
  // ...
};
```

### React Components

- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use meaningful component names

**Good:**
```typescript
const UserProfile = ({ userId }: { userId: string }) => {
  const user = useUser(userId);

  if (!user) return <Spinner />;

  return <div>{user.name}</div>;
};
```

### Event Naming

Use namespaced event names:
- `plugin:action` - Plugin lifecycle events
- `user:action` - User-related events
- `data:action` - Data-related events

**Examples:**
```typescript
context.eventBus.emit('plugin:ready', { id: 'my-plugin' });
context.eventBus.emit('user:login', { userId: '123' });
context.eventBus.emit('data:refresh', { timestamp: Date.now() });
```

### File Organization

```
plugin-name/
├── src/
│   ├── Plugin.tsx           # Main component
│   ├── components/          # Sub-components
│   ├── hooks/               # Custom hooks
│   ├── utils/               # Utility functions
│   └── types.ts             # Local types
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

### Styling

- Use Tailwind CSS classes
- Follow existing patterns
- Keep styles co-located with components
- Use shared UI components when possible

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

**Examples:**
```
feat: add user authentication plugin
fix: resolve event bus memory leak
docs: update plugin creation guide
refactor: simplify plugin loader logic
```

## Pull Request Process

1. **Ensure your code:**
   - Passes TypeScript checks
   - Builds successfully
   - Follows coding standards
   - Includes necessary documentation

2. **Update documentation:**
   - README.md if adding features
   - ARCHITECTURE.md for architectural changes
   - Inline code comments

3. **Create pull request:**
   - Use descriptive title
   - Reference related issues
   - Describe changes clearly
   - Include screenshots if UI changes

4. **Code review:**
   - Address reviewer feedback
   - Keep discussions constructive
   - Update PR as needed

## Testing

### Manual Testing

1. **Start development servers:**
   ```bash
   pnpm dev
   ```

2. **Test in browser:**
   - Visit http://localhost:3000
   - Test plugin functionality
   - Check browser console for errors
   - Test event communication

### Type Checking

```bash
pnpm type-check
```

### Build Testing

```bash
pnpm build
```

## Documentation

### Code Comments

- Explain "why" not "what"
- Document complex algorithms
- Add JSDoc for public APIs

**Good:**
```typescript
/**
 * Load a plugin from a remote URL
 * Uses Module Federation to dynamically import the plugin
 * @param id - Unique plugin identifier
 * @param options - Plugin loading options
 */
async loadPlugin(id: string, options: LoadPluginOptions): Promise<PluginModule>
```

### README Updates

When adding features, update:
- Features list
- Usage examples
- Configuration options

## Common Issues

### Module Federation Errors

**Issue:** `Container not found on window object`

**Solution:**
- Check plugin is running (correct port)
- Verify scope name matches in both configs
- Ensure script loaded successfully

### Type Errors

**Issue:** `Cannot find module '@shared/types'`

**Solution:**
```bash
pnpm build:shared
```

### Port Conflicts

**Issue:** `Port 3001 already in use`

**Solution:**
- Change port in plugin's vite.config.ts
- Update URL in host's plugin config
- Kill process using the port

## Getting Help

- Check existing [Issues](https://github.com/your-org/react-plugin-ui/issues)
- Read [ARCHITECTURE.md](./ARCHITECTURE.md)
- Review example plugins
- Ask in Discussions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
