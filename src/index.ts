#!/usr/bin/env node

/**
 * Pemalas - Full-featured terminal-based text editor with AI agent extensibility
 * Main entry point for the application
 */

import { program } from 'commander';
import { PemalasEditor } from './core/editor';
import { version } from '../package.json';

program
    .name('malas')
    .description('Full-featured terminal-based text editor with AI agent extensibility')
    .version(version)
    .argument('[files...]', 'files to open')
    .option('-p, --plugin <plugins...>', 'load specific plugins')
    .option('-c, --config <path>', 'path to configuration file')
    .option('--no-plugins', 'disable all plugins')
    .option('--debug', 'enable debug mode')
    .action(async (files: string[], options) => {
        try {
            const editor = new PemalasEditor({
                files,
                plugins: options.plugin,
                configPath: options.config,
                enablePlugins: options.plugins !== false,
                debug: options.debug || false
            });

            await editor.start();
        } catch (error) {
            console.error('Failed to start Pemalas editor:', error);
            process.exit(1);
        }
    });

program.parse();