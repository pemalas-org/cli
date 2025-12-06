/**
 * Configuration Manager - handles editor configuration
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

export interface EditorConfig {
    // General settings
    theme: string;
    fontSize: number;
    fontFamily: string;
    tabSize: number;
    wordWrap: boolean;
    lineNumbers: boolean;
    minimap: boolean;

    // Editor behavior
    autoSave: boolean;
    autoSaveDelay: number;
    autoIndent: boolean;
    trimWhitespace: boolean;
    insertFinalNewline: boolean;

    // Key bindings
    keyBindings: Record<string, string>;

    // Plugin settings
    plugins: {
        enabled: string[];
        disabled: string[];
        config: Record<string, any>;
    };

    // AI agent settings
    aiAgents: {
        defaultProvider: string;
        providers: Record<string, {
            apiKey?: string;
            model?: string;
            endpoint?: string;
            maxTokens?: number;
            temperature?: number;
        }>;
    };

    // UI settings
    ui: {
        showStatusBar: boolean;
        showSidebar: boolean;
        showTabs: boolean;
        sidebarWidth: number;
        terminalHeight: number;
    };

    // File settings
    files: {
        exclude: string[];
        include: string[];
        maxFileSize: number;
        encoding: string;
    };
}

export class ConfigManager {
    private configPath: string;
    private config: EditorConfig;
    private defaultConfig: EditorConfig;

    constructor(configPath?: string) {
        this.configPath = configPath || this.getDefaultConfigPath();
        this.defaultConfig = this.getDefaultConfig();
        this.config = { ...this.defaultConfig };
    }

    /**
     * Load configuration from file
     */
    async load(): Promise<void> {
        try {
            const exists = await this.fileExists(this.configPath);
            if (!exists) {
                await this.save();
                return;
            }

            const content = await fs.readFile(this.configPath, 'utf-8');
            const userConfig = JSON.parse(content);

            // Merge with default config
            this.config = this.mergeConfig(this.defaultConfig, userConfig);
        } catch (error) {
            console.warn(`Failed to load config from ${this.configPath}:`, error);
            this.config = { ...this.defaultConfig };
        }
    }

    /**
     * Save configuration to file
     */
    async save(): Promise<void> {
        try {
            const configDir = path.dirname(this.configPath);
            await fs.mkdir(configDir, { recursive: true });

            const content = JSON.stringify(this.config, null, 2);
            await fs.writeFile(this.configPath, content, 'utf-8');
        } catch (error) {
            throw new Error(`Failed to save config to ${this.configPath}: ${error}`);
        }
    }

    /**
     * Get configuration value
     */
    get<K extends keyof EditorConfig>(key: K): EditorConfig[K] {
        return this.config[key];
    }

    /**
     * Set configuration value
     */
    set<K extends keyof EditorConfig>(key: K, value: EditorConfig[K]): void {
        this.config[key] = value;
    }

    /**
     * Get nested configuration value
     */
    getNested(path: string): any {
        const keys = path.split('.');
        let current: any = this.config;

        for (const key of keys) {
            if (current && typeof current === 'object' && key in current) {
                current = current[key];
            } else {
                return undefined;
            }
        }

        return current;
    }

    /**
     * Set nested configuration value
     */
    setNested(path: string, value: any): void {
        const keys = path.split('.');
        const lastKey = keys.pop()!;
        let current: any = this.config;

        for (const key of keys) {
            if (!(key in current) || typeof current[key] !== 'object') {
                current[key] = {};
            }
            current = current[key];
        }

        current[lastKey] = value;
    }

    /**
     * Get entire configuration
     */
    getAll(): EditorConfig {
        return { ...this.config };
    }

    /**
     * Reset configuration to defaults
     */
    reset(): void {
        this.config = { ...this.defaultConfig };
    }

    /**
     * Get default configuration
     */
    private getDefaultConfig(): EditorConfig {
        return {
            theme: 'default',
            fontSize: 14,
            fontFamily: 'monospace',
            tabSize: 4,
            wordWrap: false,
            lineNumbers: true,
            minimap: true,

            autoSave: false,
            autoSaveDelay: 1000,
            autoIndent: true,
            trimWhitespace: true,
            insertFinalNewline: true,

            keyBindings: {
                'Ctrl+Q': 'file.quit',
                'Ctrl+S': 'file.save',
                'Ctrl+O': 'file.open',
                'Ctrl+F': 'edit.find',
                'Ctrl+H': 'edit.replace',
                'Ctrl+Z': 'edit.undo',
                'Ctrl+Y': 'edit.redo',
                'Ctrl+C': 'edit.copy',
                'Ctrl+X': 'edit.cut',
                'Ctrl+V': 'edit.paste'
            },

            plugins: {
                enabled: [],
                disabled: [],
                config: {}
            },

            aiAgents: {
                defaultProvider: 'openai',
                providers: {
                    openai: {
                        model: 'gpt-3.5-turbo',
                        maxTokens: 2048,
                        temperature: 0.7
                    },
                    claude: {
                        model: 'claude-3-sonnet-20240229',
                        maxTokens: 2048,
                        temperature: 0.7
                    }
                }
            },

            ui: {
                showStatusBar: true,
                showSidebar: true,
                showTabs: true,
                sidebarWidth: 250,
                terminalHeight: 200
            },

            files: {
                exclude: ['node_modules/**', '.git/**', 'dist/**', 'build/**'],
                include: ['**/*.{js,ts,jsx,tsx,py,java,cpp,c,h,hpp,go,rs,php,rb,swift,kt}'],
                maxFileSize: 10 * 1024 * 1024, // 10MB
                encoding: 'utf-8'
            }
        };
    }

    /**
     * Get default config path
     */
    private getDefaultConfigPath(): string {
        const homeDir = os.homedir();
        return path.join(homeDir, '.pemalas', 'config.json');
    }

    /**
     * Check if file exists
     */
    private async fileExists(filePath: string): Promise<boolean> {
        try {
            await fs.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Deep merge configuration objects
     */
    private mergeConfig(defaultConfig: EditorConfig, userConfig: Partial<EditorConfig>): EditorConfig {
        const merged = { ...defaultConfig };

        for (const key in userConfig) {
            const userValue = userConfig[key as keyof EditorConfig];
            const defaultValue = merged[key as keyof EditorConfig];

            if (userValue !== undefined) {
                if (typeof userValue === 'object' && userValue !== null && !Array.isArray(userValue) && typeof defaultValue === 'object' && defaultValue !== null && !Array.isArray(defaultValue)) {
                    merged[key as keyof EditorConfig] = this.mergeObjects(defaultValue, userValue) as any;
                } else {
                    merged[key as keyof EditorConfig] = userValue as any;
                }
            }
        }

        return merged;
    }

    /**
     * Deep merge two objects
     */
    private mergeObjects(target: any, source: any): any {
        const result = { ...target };

        for (const key in source) {
            if (source[key] !== undefined) {
                if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key]) && typeof result[key] === 'object' && result[key] !== null && !Array.isArray(result[key])) {
                    result[key] = this.mergeObjects(result[key], source[key]);
                } else {
                    result[key] = source[key];
                }
            }
        }

        return result;
    }
}