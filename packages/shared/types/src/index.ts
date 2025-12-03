import { QueryClient } from '@tanstack/react-query';
import { StoreApi, UseBoundStore } from 'zustand';

/**
 * Plugin Status
 */
export type PluginStatus = 'loading' | 'loaded' | 'error' | 'unloaded';

/**
 * Plugin Manifest
 * Metadata about a plugin
 */
export interface PluginManifest {
  name: string;
  version: string;
  description: string;
  author?: string;
  homepage?: string;
  permissions?: string[];
  dependencies?: Record<string, string>;
}

/**
 * Event Bus Interface
 */
export interface EventBus {
  on<T = any>(event: string, handler: (data: T) => void | Promise<void>): void;
  once<T = any>(event: string, handler: (data: T) => void | Promise<void>): void;
  off<T = any>(event: string, handler: (data: T) => void | Promise<void>): void;
  emit<T = any>(event: string, data?: T): void;
  emitAsync<T = any>(event: string, data?: T): Promise<void>;
  clear(event?: string): void;
  getEvents(): string[];
  listenerCount(event: string): number;
}

/**
 * Plugin Context
 * Provided to each plugin for accessing platform services
 */
export interface PluginContext {
  // Core services
  eventBus: EventBus;
  store: UseBoundStore<StoreApi<any>>;
  queryClient: QueryClient;

  // User & permissions
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  permissions: string[];

  // Navigation
  navigate: (path: string) => void;

  // Optional: API client, logger, etc.
  api?: any;
  logger?: {
    info: (...args: any[]) => void;
    warn: (...args: any[]) => void;
    error: (...args: any[]) => void;
  };
}

/**
 * Plugin Component Props
 */
export interface PluginProps {
  context: PluginContext;
}

/**
 * Plugin Component Type
 */
export type Plugin = React.ComponentType<PluginProps>;

/**
 * Plugin Module
 * The module exported by a plugin
 */
export interface PluginModule {
  default: Plugin;
  manifest?: PluginManifest;
}

/**
 * Plugin Route
 * For plugins that want to register routes
 */
export interface PluginRoute {
  path: string;
  component: React.ComponentType<any>;
  exact?: boolean;
  title?: string;
}

/**
 * Plugin Menu Item
 * For plugins that want to add menu items
 */
export interface PluginMenuItem {
  id: string;
  label: string;
  icon?: string;
  onClick?: () => void;
  href?: string;
  children?: PluginMenuItem[];
}

/**
 * Plugin Widget
 * For plugins that expose embeddable widgets
 */
export interface PluginWidget {
  id: string;
  name: string;
  component: React.ComponentType<any>;
  defaultSize?: {
    width: number;
    height: number;
  };
  resizable?: boolean;
}

/**
 * Plugin API
 * Public API that plugins can expose to other plugins
 */
export interface PluginAPI {
  [key: string]: any;
}

/**
 * Plugin Configuration
 * Configuration options for loading a plugin
 */
export interface PluginConfig {
  id: string;
  url: string;
  scope: string;
  module: string;
  metadata?: Partial<PluginManifest>;
  enabled?: boolean;
}

/**
 * Plugin Events
 */
export type PluginEvent =
  | {
      type: 'plugin:loaded';
      payload: { id: string; metadata?: Partial<PluginManifest> };
    }
  | {
      type: 'plugin:unloaded';
      payload: { id: string };
    }
  | {
      type: 'plugin:error';
      payload: { id: string; error: any };
    }
  | {
      type: 'plugin:activated';
      payload: { id: string };
    }
  | {
      type: 'plugin:deactivated';
      payload: { id: string };
    };

/**
 * Utility Types
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

/**
 * Common Data Types
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}
