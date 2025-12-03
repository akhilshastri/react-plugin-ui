import { create } from 'zustand';
import { PluginManifest, PluginStatus } from '@shared/types';

interface PluginState {
  id: string;
  manifest: PluginManifest;
  status: PluginStatus;
  error?: string;
}

interface PluginStore {
  plugins: Map<string, PluginState>;
  activePluginId: string | null;

  // Actions
  registerPlugin: (id: string, manifest: PluginManifest) => void;
  updatePluginStatus: (id: string, status: PluginStatus, error?: string) => void;
  unregisterPlugin: (id: string) => void;
  setActivePlugin: (id: string | null) => void;
  getPlugin: (id: string) => PluginState | undefined;
  getPluginsByStatus: (status: PluginStatus) => PluginState[];
}

/**
 * Plugin Store
 * Manages plugin registration, status, and lifecycle
 */
export const usePluginStore = create<PluginStore>((set, get) => ({
  plugins: new Map(),
  activePluginId: null,

  registerPlugin: (id, manifest) => {
    set((state) => {
      const newPlugins = new Map(state.plugins);
      newPlugins.set(id, {
        id,
        manifest,
        status: 'loading',
      });
      return { plugins: newPlugins };
    });
  },

  updatePluginStatus: (id, status, error) => {
    set((state) => {
      const newPlugins = new Map(state.plugins);
      const plugin = newPlugins.get(id);
      if (plugin) {
        newPlugins.set(id, {
          ...plugin,
          status,
          error,
        });
      }
      return { plugins: newPlugins };
    });
  },

  unregisterPlugin: (id) => {
    set((state) => {
      const newPlugins = new Map(state.plugins);
      newPlugins.delete(id);
      return {
        plugins: newPlugins,
        activePluginId: state.activePluginId === id ? null : state.activePluginId,
      };
    });
  },

  setActivePlugin: (id) => {
    set({ activePluginId: id });
  },

  getPlugin: (id) => {
    return get().plugins.get(id);
  },

  getPluginsByStatus: (status) => {
    return Array.from(get().plugins.values()).filter((p) => p.status === status);
  },
}));
