/**
 * Terminal UI implementation using Blessed
 */

import { EventEmitter } from 'events';
import * as blessed from 'blessed';
import { PemalasEditor } from '../core/editor';

export class TerminalUI extends EventEmitter {
    private editor: PemalasEditor;
    private screen: blessed.Widgets.Screen;
    private isInitialized: boolean = false;

    constructor(editor: PemalasEditor) {
        super();
        this.editor = editor;
    }

    /**
     * Initialize the terminal UI
     */
    async initialize(): Promise<void> {
        if (this.isInitialized) {
            return;
        }

        // Create blessed screen
        this.screen = blessed.screen({
            smartCSR: true,
            title: 'Pemalas Editor',
            cursor: {
                artificial: true,
                shape: 'block',
                blink: true
            }
        });

        // Setup key bindings
        this.setupKeyBindings();

        this.isInitialized = true;
    }

    /**
     * Start the UI event loop
     */
    async start(): Promise<void> {
        if (!this.isInitialized) {
            throw new Error('UI not initialized');
        }

        // Render the screen
        this.screen.render();
    }

    /**
     * Stop the UI
     */
    async stop(): Promise<void> {
        if (this.screen) {
            this.screen.destroy();
        }
    }

    /**
     * Setup key bindings
     */
    private setupKeyBindings(): void {
        // Quit with Ctrl+C or Ctrl+Q
        this.screen.key(['C-c', 'C-q'], () => {
            this.emit('quit');
        });

        // Other basic key bindings will be added here
    }

    /**
     * Get the blessed screen instance
     */
    getScreen(): blessed.Widgets.Screen {
        return this.screen;
    }
}