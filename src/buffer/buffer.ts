/**
 * Text Buffer - represents a single text buffer
 */

export class TextBuffer {
    private _content: string;
    private _filePath: string;
    private _dirty: boolean = false;
    private _cursor: { line: number; column: number } = { line: 0, column: 0 };
    private _selection: { start: { line: number; column: number }; end: { line: number; column: number } } | null = null;

    constructor(filePath: string, content: string = '') {
        this._filePath = filePath;
        this._content = content;
    }

    /**
     * Get buffer content
     */
    getContent(): string {
        return this._content;
    }

    /**
     * Set buffer content
     */
    setContent(content: string): void {
        if (content !== this._content) {
            this._content = content;
            this._dirty = true;
        }
    }

    /**
     * Get file path
     */
    get filePath(): string {
        return this._filePath;
    }

    /**
     * Set file path
     */
    setFilePath(filePath: string): void {
        this._filePath = filePath;
    }

    /**
     * Check if buffer is dirty (has unsaved changes)
     */
    isDirty(): boolean {
        return this._dirty;
    }

    /**
     * Set dirty status
     */
    setDirty(dirty: boolean): void {
        this._dirty = dirty;
    }

    /**
     * Get cursor position
     */
    getCursor(): { line: number; column: number } {
        return { ...this._cursor };
    }

    /**
     * Set cursor position
     */
    setCursor(line: number, column: number): void {
        this._cursor = { line, column };
    }

    /**
     * Get selection
     */
    getSelection(): { start: { line: number; column: number }; end: { line: number; column: number } } | null {
        return this._selection ? { ...this._selection } : null;
    }

    /**
     * Set selection
     */
    setSelection(start: { line: number; column: number }, end: { line: number; column: number }): void {
        this._selection = { start: { ...start }, end: { ...end } };
    }

    /**
     * Clear selection
     */
    clearSelection(): void {
        this._selection = null;
    }

    /**
     * Get content as lines
     */
    getLines(): string[] {
        return this._content.split('\n');
    }

    /**
     * Get line at specific index
     */
    getLine(lineIndex: number): string {
        const lines = this.getLines();
        return lines[lineIndex] || '';
    }

    /**
     * Insert text at cursor position
     */
    insertText(text: string): void {
        const lines = this.getLines();
        const { line, column } = this._cursor;

        if (line >= lines.length) {
            // Add new lines if needed
            for (let i = lines.length; i <= line; i++) {
                lines.push('');
            }
        }

        const currentLine = lines[line] || '';
        const newLine = currentLine.slice(0, column) + text + currentLine.slice(column);
        lines[line] = newLine;

        this._content = lines.join('\n');
        this._dirty = true;

        // Update cursor position
        this._cursor.column += text.length;
    }

    /**
     * Delete text at cursor position
     */
    deleteText(length: number = 1): void {
        const lines = this.getLines();
        const { line, column } = this._cursor;

        if (line >= lines.length) {
            return;
        }

        const currentLine = lines[line] || '';
        const newLine = currentLine.slice(0, Math.max(0, column - length)) + currentLine.slice(column);
        lines[line] = newLine;

        this._content = lines.join('\n');
        this._dirty = true;

        // Update cursor position
        this._cursor.column = Math.max(0, column - length);
    }

    /**
     * Get buffer length
     */
    getLength(): number {
        return this._content.length;
    }

    /**
     * Get line count
     */
    getLineCount(): number {
        return this.getLines().length;
    }
}