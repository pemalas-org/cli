/**
 * File System Manager - handles file operations
 */

import * as fs from 'fs/promises';
import * as path from 'path';

export class FileSystemManager {
    /**
     * Read file content
     */
    async readFile(filePath: string): Promise<string> {
        try {
            const absolutePath = path.resolve(filePath);
            return await fs.readFile(absolutePath, 'utf-8');
        } catch (error) {
            throw new Error(`Failed to read file ${filePath}: ${error}`);
        }
    }

    /**
     * Write file content
     */
    async writeFile(filePath: string, content: string): Promise<void> {
        try {
            const absolutePath = path.resolve(filePath);

            // Ensure directory exists
            const dir = path.dirname(absolutePath);
            await fs.mkdir(dir, { recursive: true });

            await fs.writeFile(absolutePath, content, 'utf-8');
        } catch (error) {
            throw new Error(`Failed to write file ${filePath}: ${error}`);
        }
    }

    /**
     * Check if file exists
     */
    async fileExists(filePath: string): Promise<boolean> {
        try {
            const absolutePath = path.resolve(filePath);
            await fs.access(absolutePath);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Check if path is a directory
     */
    async isDirectory(filePath: string): Promise<boolean> {
        try {
            const absolutePath = path.resolve(filePath);
            const stats = await fs.stat(absolutePath);
            return stats.isDirectory();
        } catch {
            return false;
        }
    }

    /**
     * Get file stats
     */
    async getFileStats(filePath: string): Promise<{
        size: number;
        modified: Date;
        created: Date;
        isDirectory: boolean;
        isFile: boolean;
    }> {
        try {
            const absolutePath = path.resolve(filePath);
            const stats = await fs.stat(absolutePath);

            return {
                size: stats.size,
                modified: stats.mtime,
                created: stats.birthtime,
                isDirectory: stats.isDirectory(),
                isFile: stats.isFile()
            };
        } catch (error) {
            throw new Error(`Failed to get stats for ${filePath}: ${error}`);
        }
    }

    /**
     * List directory contents
     */
    async listDirectory(dirPath: string): Promise<string[]> {
        try {
            const absolutePath = path.resolve(dirPath);
            return await fs.readdir(absolutePath);
        } catch (error) {
            throw new Error(`Failed to list directory ${dirPath}: ${error}`);
        }
    }

    /**
     * Create directory
     */
    async createDirectory(dirPath: string): Promise<void> {
        try {
            const absolutePath = path.resolve(dirPath);
            await fs.mkdir(absolutePath, { recursive: true });
        } catch (error) {
            throw new Error(`Failed to create directory ${dirPath}: ${error}`);
        }
    }

    /**
     * Delete file or directory
     */
    async delete(filePath: string): Promise<void> {
        try {
            const absolutePath = path.resolve(filePath);
            const stats = await fs.stat(absolutePath);

            if (stats.isDirectory()) {
                await fs.rmdir(absolutePath, { recursive: true });
            } else {
                await fs.unlink(absolutePath);
            }
        } catch (error) {
            throw new Error(`Failed to delete ${filePath}: ${error}`);
        }
    }

    /**
     * Copy file
     */
    async copy(sourcePath: string, destPath: string): Promise<void> {
        try {
            const absoluteSource = path.resolve(sourcePath);
            const absoluteDest = path.resolve(destPath);

            const content = await fs.readFile(absoluteSource);

            // Ensure destination directory exists
            const destDir = path.dirname(absoluteDest);
            await fs.mkdir(destDir, { recursive: true });

            await fs.writeFile(absoluteDest, content);
        } catch (error) {
            throw new Error(`Failed to copy ${sourcePath} to ${destPath}: ${error}`);
        }
    }

    /**
     * Move/rename file
     */
    async move(sourcePath: string, destPath: string): Promise<void> {
        try {
            const absoluteSource = path.resolve(sourcePath);
            const absoluteDest = path.resolve(destPath);

            // Ensure destination directory exists
            const destDir = path.dirname(absoluteDest);
            await fs.mkdir(destDir, { recursive: true });

            await fs.rename(absoluteSource, absoluteDest);
        } catch (error) {
            throw new Error(`Failed to move ${sourcePath} to ${destPath}: ${error}`);
        }
    }

    /**
     * Get current working directory
     */
    getCurrentDirectory(): string {
        return process.cwd();
    }

    /**
     * Resolve path to absolute path
     */
    resolvePath(filePath: string): string {
        return path.resolve(filePath);
    }

    /**
     * Get relative path from current directory
     */
    getRelativePath(filePath: string): string {
        return path.relative(process.cwd(), path.resolve(filePath));
    }
}