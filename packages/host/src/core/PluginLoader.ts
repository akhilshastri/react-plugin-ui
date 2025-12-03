import { PluginManifest, PluginModule } from '@shared/types';
import { eventBus } from './EventBus';

interface RemoteContainer {
  get: (module: string) => Promise<() => any>;
  init: (shareScope: any) => Promise<void>;
}

declare global {
  interface Window {
    [key: string]: RemoteContainer | any;
  }
}

interface LoadPluginOptions {
  url: string;
  scope: string;
  module: string;
  metadata?: Partial<PluginManifest>;
}

/**
 * Plugin Loader for dynamic Module Federation
 * Loads plugins from remote URLs at runtime
 */
export class PluginLoader {
  private loadedPlugins = new Map<string, PluginModule>();
  private loadingPromises = new Map<string, Promise<PluginModule>>();

  /**
   * Load a plugin from a remote URL
   * @param id - Unique plugin identifier
   * @param options - Plugin loading options
   */
  async loadPlugin(id: string, options: LoadPluginOptions): Promise<PluginModule> {
    // Return cached plugin if already loaded
    if (this.loadedPlugins.has(id)) {
      console.log(`[PluginLoader] Plugin "${id}" already loaded, returning cached version`);
      return this.loadedPlugins.get(id)!;
    }

    // Return in-progress loading promise if already loading
    if (this.loadingPromises.has(id)) {
      console.log(`[PluginLoader] Plugin "${id}" is already loading, waiting...`);
      return this.loadingPromises.get(id)!;
    }

    // Start loading
    const loadingPromise = this._loadPlugin(id, options);
    this.loadingPromises.set(id, loadingPromise);

    try {
      const plugin = await loadingPromise;
      this.loadedPlugins.set(id, plugin);
      this.loadingPromises.delete(id);

      // Emit success event
      eventBus.emit('plugin:loaded', {
        id,
        metadata: options.metadata,
      });

      return plugin;
    } catch (error) {
      this.loadingPromises.delete(id);

      // Emit error event
      eventBus.emit('plugin:error', {
        id,
        error,
      });

      throw error;
    }
  }

  private async _loadPlugin(id: string, options: LoadPluginOptions): Promise<PluginModule> {
    const { url, scope, module } = options;

    console.log(`[PluginLoader] Loading plugin "${id}" from ${url}`);

    try {
      // Load the remote script
      await this.loadRemoteScript(url, scope);

      // Get the container
      const container = window[scope] as RemoteContainer;
      if (!container) {
        throw new Error(`Container "${scope}" not found on window object`);
      }

      // Initialize the container with shared scope
      await container.init(__webpack_share_scopes__.default);

      // Get the module
      const factory = await container.get(module);
      const Module = factory();

      console.log(`[PluginLoader] Successfully loaded plugin "${id}"`);

      return Module;
    } catch (error) {
      console.error(`[PluginLoader] Failed to load plugin "${id}":`, error);
      throw new Error(`Failed to load plugin "${id}": ${error}`);
    }
  }

  /**
   * Load a remote script
   */
  private loadRemoteScript(url: string, scope: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if script is already loaded
      const existingScript = document.querySelector(`script[data-scope="${scope}"]`);
      if (existingScript) {
        console.log(`[PluginLoader] Script for "${scope}" already loaded`);
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = url;
      script.type = 'text/javascript';
      script.async = true;
      script.setAttribute('data-scope', scope);

      script.onload = () => {
        console.log(`[PluginLoader] Script loaded: ${url}`);
        resolve();
      };

      script.onerror = () => {
        reject(new Error(`Failed to load script: ${url}`));
      };

      document.head.appendChild(script);
    });
  }

  /**
   * Unload a plugin
   * @param id - Plugin identifier
   */
  async unloadPlugin(id: string): Promise<void> {
    if (!this.loadedPlugins.has(id)) {
      console.warn(`[PluginLoader] Plugin "${id}" is not loaded`);
      return;
    }

    this.loadedPlugins.delete(id);

    // Emit unload event
    eventBus.emit('plugin:unloaded', { id });

    console.log(`[PluginLoader] Plugin "${id}" unloaded`);
  }

  /**
   * Get loaded plugin
   * @param id - Plugin identifier
   */
  getPlugin(id: string): PluginModule | undefined {
    return this.loadedPlugins.get(id);
  }

  /**
   * Check if plugin is loaded
   * @param id - Plugin identifier
   */
  isLoaded(id: string): boolean {
    return this.loadedPlugins.has(id);
  }

  /**
   * Get all loaded plugin IDs
   */
  getLoadedPlugins(): string[] {
    return Array.from(this.loadedPlugins.keys());
  }
}

// Export singleton instance
export const pluginLoader = new PluginLoader();

// Make it available globally for debugging
if (typeof window !== 'undefined') {
  (window as any).pluginLoader = pluginLoader;
}
