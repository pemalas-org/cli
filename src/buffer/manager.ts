/**
 * Buffer Manager - handles text buffers and file operations
 */

import { EventEmitter } from 'events';
import { TextBuffer } from './buffer';
import { FileSystemManager } from '../filesystem/manager';

export class BufferManager extends EventEmitter {
    private fileSystemManager: FileSystemManager;
    private buffers: Map<string, TextBuffer> = new Map();
    private activeBuffer: TextBuffer | null = null;

    constructor(fileSystemManager: FileSystemManager) {
        super();
        this.fileSystemManager = fileSystemManager;
    }

    /**
     * Open a file and create a buffer
     */
    async openFile(filePath: string): Promise<TextBuffer> {
        try {
            const content = await this.fileSystemManager.readFile(filePath);
            const buffer = new TextBuffer(filePath, content);

            this.buffers.set(filePath, buffer);
            this.activeBuffer = buffer;

            this.emit('bufferOpened', buffer);
            return buffer;
        } catch (error) {
            this.emit('error', error);
            throw error;
        }
    }

    /**
     * Create a new buffer
     */
    createBuffer(filePath?: string): TextBuffer {
        const buffer = new TextBuffer(filePath || 'untitled', '');

        if (filePath) {
            this.buffers.set(filePath, buffer);
        }

        if (!this.activeBuffer) {
            this.activeBuffer = buffer;
        }

        this.emit('bufferCreated', buffer);
        return buffer;
    }

    /**
     * Close a buffer
     */
    closeBuffer(filePath: string): void {
        const buffer = this.buffers.get(filePath);
        if (buffer) {
            this.buffers.delete(filePath);

            if (this.activeBuffer === buffer) {
                this.activeBuffer = this.buffers.values().next().value || null;
            }

            this.emit('bufferClosed', buffer);
        }
    }

    /**
     * Save the active buffer
     */
    async saveActiveBuffer(): Promise<void> {
        if (!this.activeBuffer) {
            throw new Error('No active buffer to save');
        }

        if (!this.activeBuffer.filePath) {
            throw new Error('Buffer has no file path');
        }

        try {
            await this.fileSystemManager.writeFile(
                this.activeBuffer.filePath,
                this.activeBuffer.getContent()
            );

            this.activeBuffer.setDirty(false);
            this.emit('bufferSaved', this.activeBuffer);
        } catch (error) {
            this.emit('error', error);
            throw error;
        }
    }

    /**
     * Get active buffer
     */
    getActiveBuffer(): TextBuffer | null {
        return this.activeBuffer;
    }

    /**
     * Set active buffer
     */
    setActiveBuffer(buffer: TextBuffer): void {
        this.activeBuffer = buffer;
        this.emit('activeBufferChanged', buffer);
    }

    /**
     * Get buffer by file path
     */
    getBuffer(filePath: string): TextBuffer | undefined {
        return this.buffers.get(filePath);
    }

    /**
     * Get all buffers
     */
    getAllBuffers(): TextBuffer[] {
        return Array.from(this.buffers.values());
    }
}