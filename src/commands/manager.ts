/**
 * Command Manager - handles command registration and execution
 */

import { EventEmitter } from 'events';

export type CommandHandler = (...args: any[]) => Promise<any> | any;

export interface Command {
    name: string;
    description: string;
    handler: CommandHandler;
    category?: string;
    keybinding?: string;
}

export class CommandManager extends EventEmitter {
    private commands: Map<string, Command> = new Map();
    private categories: Map<string, Set<string>> = new Map();

    /**
     * Register a command
     */
    registerCommand(name: string, handler: CommandHandler, description?: string, category?: string, keybinding?: string): void {
        const command: Command = {
            name,
            description: description || '',
            handler,
            category: category || 'general',
            keybinding
        };

        this.commands.set(name, command);

        // Add to category
        if (!this.categories.has(category || 'general')) {
            this.categories.set(category || 'general', new Set());
        }
        this.categories.get(category || 'general')!.add(name);

        this.emit('commandRegistered', command);
    }

    /**
     * Unregister a command
     */
    unregisterCommand(name: string): boolean {
        const command = this.commands.get(name);
        if (!command) {
            return false;
        }

        // Remove from category
        if (command.category && this.categories.has(command.category)) {
            this.categories.get(command.category)!.delete(name);
        }

        // Remove from commands
        this.commands.delete(name);

        this.emit('commandUnregistered', command);
        return true;
    }

    /**
     * Execute a command
     */
    async executeCommand(name: string, ...args: any[]): Promise<any> {
        const command = this.commands.get(name);
        if (!command) {
            throw new Error(`Command '${name}' not found`);
        }

        try {
            this.emit('commandExecuting', command, args);
            const result = await command.handler(...args);
            this.emit('commandExecuted', command, args, result);
            return result;
        } catch (error) {
            this.emit('commandError', command, args, error);
            throw error;
        }
    }

    /**
     * Get command by name
     */
    getCommand(name: string): Command | undefined {
        return this.commands.get(name);
    }

    /**
     * Get all commands
     */
    getAllCommands(): Command[] {
        return Array.from(this.commands.values());
    }

    /**
     * Get commands by category
     */
    getCommandsByCategory(category: string): Command[] {
        const commandNames = this.categories.get(category);
        if (!commandNames) {
            return [];
        }

        return Array.from(commandNames)
            .map(name => this.commands.get(name))
            .filter((cmd): cmd is Command => cmd !== undefined);
    }

    /**
     * Get all categories
     */
    getCategories(): string[] {
        return Array.from(this.categories.keys());
    }

    /**
     * Check if command exists
     */
    hasCommand(name: string): boolean {
        return this.commands.has(name);
    }

    /**
     * Find command by keybinding
     */
    findCommandByKeybinding(keybinding: string): Command | undefined {
        for (const command of this.commands.values()) {
            if (command.keybinding === keybinding) {
                return command;
            }
        }
        return undefined;
    }

    /**
     * Get command suggestions for autocomplete
     */
    getCommandSuggestions(partial: string): Command[] {
        const lowerPartial = partial.toLowerCase();
        return this.getAllCommands().filter(cmd =>
            cmd.name.toLowerCase().startsWith(lowerPartial) ||
            cmd.description.toLowerCase().includes(lowerPartial)
        );
    }

    /**
     * Register built-in commands
     */
    registerBuiltinCommands(): void {
        // File operations
        this.registerCommand('file.open', async (filePath: string) => {
            // Implementation would open file
            console.log(`Opening file: ${filePath}`);
        }, 'Open a file', 'file', 'Ctrl+O');

        this.registerCommand('file.save', async () => {
            // Implementation would save current file
            console.log('Saving current file');
        }, 'Save current file', 'file', 'Ctrl+S');

        this.registerCommand('file.saveAs', async (filePath: string) => {
            // Implementation would save file as
            console.log(`Saving file as: ${filePath}`);
        }, 'Save file as', 'file', 'Ctrl+Shift+S');

        this.registerCommand('file.quit', async () => {
            // Implementation would quit editor
            console.log('Quitting editor');
        }, 'Quit editor', 'file', 'Ctrl+Q');

        // Edit operations
        this.registerCommand('edit.undo', async () => {
            // Implementation would undo
            console.log('Undo');
        }, 'Undo last action', 'edit', 'Ctrl+Z');

        this.registerCommand('edit.redo', async () => {
            // Implementation would redo
            console.log('Redo');
        }, 'Redo last action', 'edit', 'Ctrl+Y');

        this.registerCommand('edit.copy', async () => {
            // Implementation would copy
            console.log('Copy');
        }, 'Copy selection', 'edit', 'Ctrl+C');

        this.registerCommand('edit.cut', async () => {
            // Implementation would cut
            console.log('Cut');
        }, 'Cut selection', 'edit', 'Ctrl+X');

        this.registerCommand('edit.paste', async () => {
            // Implementation would paste
            console.log('Paste');
        }, 'Paste', 'edit', 'Ctrl+V');

        this.registerCommand('edit.find', async (searchTerm: string) => {
            // Implementation would find
            console.log(`Finding: ${searchTerm}`);
        }, 'Find text', 'edit', 'Ctrl+F');

        this.registerCommand('edit.replace', async (searchTerm: string, replaceTerm: string) => {
            // Implementation would replace
            console.log(`Replacing ${searchTerm} with ${replaceTerm}`);
        }, 'Replace text', 'edit', 'Ctrl+H');

        // View operations
        this.registerCommand('view.toggleSidebar', async () => {
            // Implementation would toggle sidebar
            console.log('Toggle sidebar');
        }, 'Toggle sidebar', 'view');

        this.registerCommand('view.toggleStatusBar', async () => {
            // Implementation would toggle status bar
            console.log('Toggle status bar');
        }, 'Toggle status bar', 'view');

        // Plugin operations
        this.registerCommand('plugin.list', async () => {
            // Implementation would list plugins
            console.log('Listing plugins');
        }, 'List all plugins', 'plugin');

        this.registerCommand('plugin.reload', async (pluginName: string) => {
            // Implementation would reload plugin
            console.log(`Reloading plugin: ${pluginName}`);
        }, 'Reload a plugin', 'plugin');

        // Help operations
        this.registerCommand('help.commands', async () => {
            // Implementation would show commands
            console.log('Showing commands help');
        }, 'Show available commands', 'help');

        this.registerCommand('help.keybindings', async () => {
            // Implementation would show keybindings
            console.log('Showing keybindings');
        }, 'Show keybindings', 'help');
    }
}