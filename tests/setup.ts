/**
 * Jest test setup
 */

// Mock console methods to reduce noise in tests
global.console = {
    ...console,
    // Uncomment to ignore a specific log level
    // log: jest.fn(),
    // debug: jest.fn(),
    // info: jest.fn(),
    // warn: jest.fn(),
    // error: jest.fn(),
};

// Mock process methods
process.env.NODE_ENV = 'test';

// Set timeout for async operations
jest.setTimeout(10000);

// Global test utilities
declare global {
    namespace jest {
        interface Matchers<R> {
            toBeValidBuffer(): R;
            toBeValidPlugin(): R;
            toBeValidCommand(): R;
        }
    }
}

// Custom matchers
expect.extend({
    toBeValidBuffer(received) {
        const pass = received &&
            typeof received.getContent === 'function' &&
            typeof received.setContent === 'function' &&
            typeof received.getCursor === 'function' &&
            typeof received.setCursor === 'function';

        if (pass) {
            return {
                message: () => `expected ${received} not to be a valid buffer`,
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${received} to be a valid buffer`,
                pass: false,
            };
        }
    },

    toBeValidPlugin(received) {
        const pass = received &&
            typeof received.initialize === 'function' &&
            typeof received.cleanup === 'function' &&
            typeof received.getName === 'function' &&
            typeof received.getVersion === 'function';

        if (pass) {
            return {
                message: () => `expected ${received} not to be a valid plugin`,
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${received} to be a valid plugin`,
                pass: false,
            };
        }
    },

    toBeValidCommand(received) {
        const pass = received &&
            typeof received.name === 'string' &&
            typeof received.description === 'string' &&
            typeof received.handler === 'function';

        if (pass) {
            return {
                message: () => `expected ${received} not to be a valid command`,
                pass: true,
            };
        } else {
            return {
                message: () => `expected ${received} to be a valid command`,
                pass: false,
            };
        }
    },
});

// Mock file system for testing
export const mockFileSystem = {
    'test.txt': 'Hello, World!\nThis is a test file.',
    'test.js': 'function test() {\n  console.log("test");\n}',
    'test.json': '{ "name": "test", "version": "1.0.0" }',
};

// Mock configuration for testing
export const mockConfig = {
    theme: 'default',
    fontSize: 14,
    tabSize: 4,
    wordWrap: false,
    lineNumbers: true,
    autoSave: false,
    keyBindings: {
        'Ctrl+Q': 'file.quit',
        'Ctrl+S': 'file.save',
    },
    plugins: {
        enabled: [],
        disabled: [],
        config: {},
    },
    aiAgents: {
        defaultProvider: 'openai',
        providers: {},
    },
    ui: {
        showStatusBar: true,
        showSidebar: true,
        showTabs: true,
    },
    files: {
        exclude: ['node_modules/**'],
        include: ['**/*.{js,ts,json}'],
        maxFileSize: 1024 * 1024,
        encoding: 'utf-8',
    },
};

// Helper functions for testing
export const createMockBuffer = (content = '', filePath = 'test.txt') => ({
    getContent: () => content,
    setContent: jest.fn(),
    getFilePath: () => filePath,
    setFilePath: jest.fn(),
    isDirty: () => false,
    setDirty: jest.fn(),
    getCursor: () => ({ line: 0, column: 0 }),
    setCursor: jest.fn(),
    getSelection: () => null,
    setSelection: jest.fn(),
    clearSelection: jest.fn(),
    getLines: () => content.split('\n'),
    getLine: (index: number) => content.split('\n')[index] || '',
    insertText: jest.fn(),
    deleteText: jest.fn(),
    getLength: () => content.length,
    getLineCount: () => content.split('\n').length,
});

export const createMockEditor = () => ({
    getBufferManager: () => ({
        getActiveBuffer: () => createMockBuffer(),
        openFile: jest.fn(),
        saveActiveBuffer: jest.fn(),
        createBuffer: jest.fn(),
        closeBuffer: jest.fn(),
        getAllBuffers: () => [],
    }),
    getPluginManager: () => ({
        loadPlugin: jest.fn(),
        unloadPlugin: jest.fn(),
        getPlugin: jest.fn(),
        getAllPlugins: () => [],
    }),
    getCommandManager: () => ({
        registerCommand: jest.fn(),
        unregisterCommand: jest.fn(),
        executeCommand: jest.fn(),
        getCommand: jest.fn(),
        getAllCommands: () => [],
    }),
    getConfigManager: () => ({
        get: jest.fn(() => mockConfig),
        set: jest.fn(),
        getNested: jest.fn(),
        setNested: jest.fn(),
        getAll: () => mockConfig,
        save: jest.fn(),
    }),
    getFileSystemManager: () => ({
        readFile: jest.fn(),
        writeFile: jest.fn(),
        fileExists: jest.fn(),
        isDirectory: jest.fn(),
        getFileStats: jest.fn(),
    }),
    getUI: () => ({
        showNotification: jest.fn(),
        showDialog: jest.fn(),
        start: jest.fn(),
        stop: jest.fn(),
    }),
    on: jest.fn(),
    off: jest.fn(),
    emit: jest.fn(),
});