/**
 * Global type definitions for Pemalas Editor
 */

import { EventEmitter } from 'events';

// Extend EventEmitter to include proper typing
export interface TypedEventEmitter extends EventEmitter {
    on(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener: (...args: any[]) => void): this;
    emit(event: string, ...args: any[]): boolean;
}

// Buffer types
export interface BufferPosition {
    line: number;
    column: number;
}

export interface BufferRange {
    start: BufferPosition;
    end: BufferPosition;
}

// UI types
export interface UIComponent {
    render(): void;
    destroy(): void;
}

export interface NotificationOptions {
    message: string;
    type?: 'info' | 'warning' | 'error';
    duration?: number;
}

// Plugin types
export interface PluginContext {
    editor: any; // PemalasEditor
    config: any;
    storage: any;
}

// Command types
export interface CommandContext {
    args: any[];
    options: Record<string, any>;
}

// File system types
export interface FileStats {
    size: number;
    modified: Date;
    created: Date;
    isDirectory: boolean;
    isFile: boolean;
}

// Configuration types
export interface Theme {
    name: string;
    colors: {
        background: string;
        foreground: string;
        cursor: string;
        selection: string;
        lineNumber: string;
        comment: string;
        keyword: string;
        string: string;
        number: string;
        operator: string;
        function: string;
        variable: string;
        type: string;
        error: string;
        warning: string;
    };
}

// Key binding types
export interface KeyBinding {
    key: string;
    command: string;
    args?: any[];
    when?: string;
}

// Search types
export interface SearchOptions {
    caseSensitive?: boolean;
    wholeWord?: boolean;
    regex?: boolean;
    preserveCase?: boolean;
}

export interface SearchResult {
    line: number;
    column: number;
    text: string;
    match: string;
}

// AI Agent types
export interface AIProvider {
    name: string;
    apiKey?: string;
    model?: string;
    endpoint?: string;
    maxTokens?: number;
    temperature?: number;
}

export interface AIResponse {
    content: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}

// Language detection
export interface LanguageInfo {
    name: string;
    extensions: string[];
    mimetypes: string[];
    patterns: string[];
}

// Git integration types
export interface GitStatus {
    modified: string[];
    added: string[];
    deleted: string[];
    untracked: string[];
}

export interface GitCommit {
    hash: string;
    message: string;
    author: string;
    date: Date;
}

// Terminal types
export interface TerminalOptions {
    shell?: string;
    cwd?: string;
    env?: Record<string, string>;
}

// Extension API types
export interface ExtensionAPI {
    // Editor access
    getEditor(): any;

    // Buffer operations
    getActiveBuffer(): any;
    openFile(path: string): Promise<any>;
    saveBuffer(): Promise<void>;

    // UI operations
    showNotification(message: string, type?: 'info' | 'warning' | 'error'): void;
    showDialog(options: any): Promise<any>;

    // Command registration
    registerCommand(name: string, handler: Function): void;
    unregisterCommand(name: string): void;

    // Event handling
    on(event: string, handler: Function): void;
    off(event: string, handler: Function): void;
    emit(event: string, ...args: any[]): void;

    // Configuration
    get(key: string): any;
    set(key: string, value: any): void;

    // Workspace
    getWorkspaceRoot(): string;
    getRelativePath(path: string): string;
}

// Error types
export class PemalasError extends Error {
    code: string;

    constructor(message: string, code: string = 'UNKNOWN_ERROR') {
        super(message);
        this.name = 'PemalasError';
        this.code = code;
    }
}

export class PluginError extends PemalasError {
    pluginName: string;

    constructor(message: string, pluginName: string, code: string = 'PLUGIN_ERROR') {
        super(message, code);
        this.name = 'PluginError';
        this.pluginName = pluginName;
    }
}

export class ConfigError extends PemalasError {
    constructor(message: string, code: string = 'CONFIG_ERROR') {
        super(message, code);
        this.name = 'ConfigError';
    }
}

export class FileError extends PemalasError {
    filePath: string;

    constructor(message: string, filePath: string, code: string = 'FILE_ERROR') {
        super(message, code);
        this.name = 'FileError';
        this.filePath = filePath;
    }
}

// Utility types
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;