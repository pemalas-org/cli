/**
 * Plugin Manager - handles loading and managing plugins
 */

import { EventEmitter } from 'events';
import { PemalasEditor } from '../core/editor';
import { Plugin } from './plugin';

export interface PluginLoadResult {
    plugin: Plugin;
    success: boolean;
    error?: Error;
}

export class PluginManager extends EventEmitter {
    private editor: PemalasEditor;
    private plugins: Map<string, Plugin> = new Map();
    private enablePlugins: boolean;

    constructor(editor: PemalasEditor, enablePlugins: boolean = true) {
        super();
        this.editor = editor;
        this.enablePlugins = enablePlugins;
    }

    /**
     * Load plugins
     */
    async loadPlugins(pluginNames?: string[]): Promise<PluginLoadResult[]> {
        if (!this.enablePlugins) {
            return [];
        }

        const results: PluginLoadResult[] = [];
        const pluginsToLoad = pluginNames || await this.discoverPlugins();

        for (const pluginName of pluginsToLoad) {
            const result = await this.loadPlugin(pluginName);
            results.push(result);
        }

        return results;
    }

    /**
     * Load a single plugin
     */
    async loadPlugin(pluginName: string): Promise<PluginLoadResult> {
        try {
            // Try to require the plugin
            const PluginClass = await this.importPlugin(pluginName);

            if (!PluginClass) {
                throw new Error(`Plugin ${pluginName} not found`);
            }

            // Create plugin instance
            const plugin = new PluginClass(this.editor);

            // Validate plugin
            if (!this.validatePlugin(plugin)) {
                throw new Error(`Plugin ${pluginName} is not valid`);
            }

            // Initialize plugin
            await plugin.initialize();

            // Store plugin
            this.plugins.set(pluginName, plugin);

            this.emit('pluginLoaded', plugin);

            return {
                plugin,
                success: true
            };
        } catch (error) {
            const pluginError = error instanceof Error ? error : new Error(String(error));

            this.emit('pluginError', pluginName, pluginError);

            return {
                plugin: null as any,
                success: false,
                error: pluginError
            };
        }
    }

    /**
     * Unload a plugin
     */
    async unloadPlugin(pluginName: string): Promise<void> {
        const plugin = this.plugins.get(pluginName);
        if (!plugin) {
            throw new Error(`Plugin ${pluginName} not loaded`);
        }

        try {
            // Cleanup plugin
            await plugin.cleanup();

            // Remove from registry
            this.plugins.delete(pluginName);

            this.emit('pluginUnloaded', plugin);
        } catch (error) {
            this.emit('pluginError', pluginName, error);
            throw error;
        }
    }

    /**
     * Unload all plugins
     */
    async unloadAllPlugins(): Promise<void> {
        const pluginNames = Array.from(this.plugins.keys());

        for (const pluginName of pluginNames) {
            try {
                await this.unloadPlugin(pluginName);
            } catch (error) {
                // Continue unloading other plugins even if one fails
                console.error(`Failed to unload plugin ${pluginName}:`, error);
            }
        }
    }

    /**
     * Get loaded plugin
     */
    getPlugin(pluginName: string): Plugin | undefined {
        return this.plugins.get(pluginName);
    }

    /**
     * Get all loaded plugins
     */
    getAllPlugins(): Plugin[] {
        return Array.from(this.plugins.values());
    }

    /**
     * Check if plugin is loaded
     */
    isPluginLoaded(pluginName: string): boolean {
        return this.plugins.has(pluginName);
    }

    /**
     * Discover available plugins
     */
    private async discoverPlugins(): Promise<string[]> {
        // This would scan for available plugins
        // For now, return empty array
        return [];
    }

    /**
     * Import plugin module
     */
    private async importPlugin(pluginName: string): Promise<typeof Plugin | null> {
        try {
            // Try to import as a package
            const module = await import(pluginName);
            return module.default || module;
        } catch {
            try {
                // Try to import as a local file
                const module = await import(`./plugins/${pluginName}`);
                return module.default || module;
            } catch {
                return null;
            }
        }
    }

    /**
     * Validate plugin
     */
    private validatePlugin(plugin: Plugin): boolean {
        return (
            typeof plugin.initialize === 'function' &&
            typeof plugin.cleanup === 'function' &&
            typeof plugin.getName === 'function' &&
            typeof plugin.getVersion === 'function'
        );
    }
}