/**
 * Plugin base class and interfaces
 */

import { PemalasEditor } from '../core/editor';

export interface PluginAPI {
    // Editor access
    getEditor(): PemalasEditor;

    // Buffer operations
    getActiveBuffer(): any; // TextBuffer | null
    openFile(filePath: string): Promise<any>; // TextBuffer
    saveBuffer(): Promise<void>;

    // UI operations
    showNotification(message: string, type?: 'info' | 'warning' | 'error'): void;
    showDialog(options: DialogOptions): Promise<DialogResult>;

    // Command registration
    registerCommand(name: string, handler: CommandHandler): void;
    unregisterCommand(name: string): void;

    // Event handling
    on(event: string, handler: EventHandler): void;
    off(event: string, handler: EventHandler): void;
    emit(event: string, ...args: any[]): void;
}

export interface DialogOptions {
    title: string;
    message: string;
    type?: 'info' | 'warning' | 'error' | 'question';
    buttons?: string[];
    defaultButton?: number;
}

export interface DialogResult {
    buttonIndex: number;
    cancelled: boolean;
}

export type CommandHandler = (...args: any[]) => Promise<any> | any;

export type EventHandler = (...args: any[]) => void;

/**
 * Base plugin class that all plugins should extend
 */
export abstract class Plugin implements PluginAPI {
    protected editor: PemalasEditor;
    protected enabled: boolean = false;

    constructor(editor: PemalasEditor) {
        this.editor = editor;
    }

    /**
     * Initialize the plugin
     */
    abstract initialize(): Promise<void>;

    /**
     * Cleanup the plugin
     */
    abstract cleanup(): Promise<void>;

    /**
     * Get plugin name
     */
    abstract getName(): string;

    /**
     * Get plugin version
     */
    abstract getVersion(): string;

    /**
     * Get plugin description
     */
    getDescription(): string {
        return '';
    }

    /**
     * Get plugin author
     */
    getAuthor(): string {
        return '';
    }

    /**
     * Check if plugin is enabled
     */
    isEnabled(): boolean {
        return this.enabled;
    }

    /**
     * Enable/disable plugin
     */
    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }

    // Plugin API implementation

    getEditor(): PemalasEditor {
        return this.editor;
    }

    getActiveBuffer(): any {
        return this.editor.getBufferManager().getActiveBuffer();
    }

    async openFile(filePath: string): Promise<any> {
        return await this.editor.getBufferManager().openFile(filePath);
    }

    async saveBuffer(): Promise<void> {
        await this.editor.getBufferManager().saveActiveBuffer();
    }

    showNotification(message: string, type: 'info' | 'warning' | 'error' = 'info'): void {
        // Implementation would show notification in UI
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    async showDialog(options: DialogOptions): Promise<DialogResult> {
        // Implementation would show dialog in UI
        // For now, return default result
        return {
            buttonIndex: 0,
            cancelled: false
        };
    }

    registerCommand(name: string, handler: CommandHandler): void {
        this.editor.getCommandManager().registerCommand(name, handler);
    }

    unregisterCommand(name: string): void {
        this.editor.getCommandManager().unregisterCommand(name);
    }

    on(event: string, handler: EventHandler): void {
        this.editor.on(event, handler);
    }

    off(event: string, handler: EventHandler): void {
        this.editor.off(event, handler);
    }

    emit(event: string, ...args: any[]): void {
        this.editor.emit(event, ...args);
    }
}

/**
 * AI Agent Plugin interface for AI-specific functionality
 */
export interface AIAgentPlugin extends Plugin {
    /**
     * Process text input and return suggestions
     */
    processText(input: string, context?: any): Promise<string[]>;

    /**
     * Generate code completion
     */
    generateCompletion(code: string, position: { line: number; column: number }): Promise<string[]>;

    /**
     * Analyze code and provide suggestions
     */
    analyzeCode(code: string, language: string): Promise<CodeAnalysisResult>;

    /**
     * Execute AI command
     */
    executeCommand(command: string, args: any[]): Promise<any>;
}

export interface CodeAnalysisResult {
    suggestions: string[];
    errors: string[];
    warnings: string[];
    improvements: string[];
}

/**
 * Plugin metadata
 */
export interface PluginMetadata {
    name: string;
    version: string;
    description: string;
    author: string;
    main: string;
    dependencies?: string[];
    engines?: {
        pemalas?: string;
    };
    keywords?: string[];
    repository?: {
        type: string;
        url: string;
    };
}