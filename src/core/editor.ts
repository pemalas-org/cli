/**
 * Core Pemalas Editor class
 * Main editor engine that orchestrates all components
 */

import { EventEmitter } from 'events';
import { TerminalUI } from '../ui/terminal';
import { BufferManager } from '../buffer/manager';
import { PluginManager } from '../plugins/manager';
import { CommandManager } from '../commands/manager';
import { ConfigManager } from '../config/manager';
import { FileSystemManager } from '../filesystem/manager';

export interface EditorOptions {
    files?: string[];
    plugins?: string[];
    configPath?: string;
    enablePlugins?: boolean;
    debug?: boolean;
}

export class PemalasEditor extends EventEmitter {
    private ui: TerminalUI;
    private bufferManager: BufferManager;
    private pluginManager: PluginManager;
    private commandManager: CommandManager;
    private configManager: ConfigManager;
    private fileSystemManager: FileSystemManager;
    private options: EditorOptions;
    private isRunning: boolean = false;

    constructor(options: EditorOptions = {}) {
        super();
        this.options = {
            enablePlugins: true,
            debug: false,
            ...options
        };

        // Initialize core components
        this.configManager = new ConfigManager(this.options.configPath);
        this.fileSystemManager = new FileSystemManager();
        this.bufferManager = new BufferManager(this.fileSystemManager);
        this.commandManager = new CommandManager();
        this.pluginManager = new PluginManager(this, this.options.enablePlugins);
        this.ui = new TerminalUI(this);

        this.setupEventHandlers();
    }

    /**
     * Start the editor
     */
    async start(): Promise<void> {
        if (this.isRunning) {
            throw new Error('Editor is already running');
        }

        try {
            // Load configuration
            await this.configManager.load();

            // Initialize UI
            await this.ui.initialize();

            // Load initial files
            if (this.options.files && this.options.files.length > 0) {
                for (const filePath of this.options.files) {
                    await this.bufferManager.openFile(filePath);
                }
            }

            // Load plugins
            if (this.options.enablePlugins) {
                await this.pluginManager.loadPlugins(this.options.plugins);
            }

            // Start the main event loop
            this.isRunning = true;
            await this.ui.start();

        } catch (error) {
            this.emit('error', error);
            throw error;
        }
    }

    /**
     * Stop the editor
     */
    async stop(): Promise<void> {
        if (!this.isRunning) {
            return;
        }

        try {
            // Unload plugins
            await this.pluginManager.unloadAllPlugins();

            // Stop UI
            await this.ui.stop();

            this.isRunning = false;
            this.emit('stopped');

        } catch (error) {
            this.emit('error', error);
            throw error;
        }
    }

    /**
     * Get editor options
     */
    getOptions(): EditorOptions {
        return { ...this.options };
    }

    /**
     * Get buffer manager
     */
    getBufferManager(): BufferManager {
        return this.bufferManager;
    }

    /**
     * Get plugin manager
     */
    getPluginManager(): PluginManager {
        return this.pluginManager;
    }

    /**
     * Get command manager
     */
    getCommandManager(): CommandManager {
        return this.commandManager;
    }

    /**
     * Get config manager
     */
    getConfigManager(): ConfigManager {
        return this.configManager;
    }

    /**
     * Get file system manager
     */
    getFileSystemManager(): FileSystemManager {
        return this.fileSystemManager;
    }

    /**
     * Get UI instance
     */
    getUI(): TerminalUI {
        return this.ui;
    }

    /**
     * Check if editor is running
     */
    isActive(): boolean {
        return this.isRunning;
    }

    /**
     * Setup event handlers
     */
    private setupEventHandlers(): void {
        // Handle process signals
        process.on('SIGINT', async () => {
            await this.stop();
            process.exit(0);
        });

        process.on('SIGTERM', async () => {
            await this.stop();
            process.exit(0);
        });

        // Forward UI events
        this.ui.on('error', (error) => this.emit('error', error));
        this.ui.on('quit', async () => {
            await this.stop();
            process.exit(0);
        });
    }
}