# Pemalas Editor

Full-featured terminal-based text editor with AI agent extensibility.

## Installation

Install globally using npm, yarn, or pnpm:

```bash
npm install -g @pemalas/editor
# or
yarn global add @pemalas/editor
# or
pnpm install -g @pemalas/editor
```

## Usage

Start the editor:

```bash
malas
```

Open specific files:

```bash
malas file1.js file2.ts
```

## Features

- 🎯 **Full-featured Editor**: Syntax highlighting, multiple tabs, split view
- 🤖 **AI Agent Integration**: Plugin system for AI agents like Claude, Codex, etc.
- ⚡ **High Performance**: Optimized for large files and fast editing
- 🔌 **Extensible**: Plugin system with TypeScript API
- 🎨 **Customizable**: Themes, keybindings, and configuration
- 📁 **File Management**: Built-in file explorer and git integration
- 🔍 **Search & Replace**: Powerful search with regex support

## AI Agent Plugins

Pemalas supports AI agent plugins that can provide intelligent code assistance:

### Available AI Agents

- **Claude Plugin**: Integration with Anthropic's Claude
- **Codex Plugin**: Integration with OpenAI's Codex
- **Kilo Code Plugin**: Integration with Kilo Code AI

### Creating AI Agent Plugins

```typescript
import { AIAgentPlugin, PluginAPI } from '@pemalas/editor';

export class MyAIAgent extends AIAgentPlugin {
  getName(): string {
    return 'my-ai-agent';
  }

  getVersion(): string {
    return '1.0.0';
  }

  async initialize(): Promise<void> {
    // Register commands
    this.registerCommand('my-ai-agent.complete', this.handleCompletion.bind(this));
  }

  async cleanup(): Promise<void> {
    // Cleanup resources
  }

  async processText(input: string, context?: any): Promise<string[]> {
    // Process text and return suggestions
    return [];
  }

  async generateCompletion(code: string, position: { line: number; column: number }): Promise<string[]> {
    // Generate code completions
    return [];
  }

  async analyzeCode(code: string, language: string): Promise<CodeAnalysisResult> {
    // Analyze code and provide suggestions
    return {
      suggestions: [],
      errors: [],
      warnings: [],
      improvements: []
    };
  }

  private async handleCompletion(): Promise<void> {
    const buffer = this.getActiveBuffer();
    if (!buffer) return;

    const content = buffer.getContent();
    const cursor = buffer.getCursor();
    const completions = await this.generateCompletion(content, cursor);
    
    // Show completions to user
  }
}
```

## Configuration

Pemalas uses a configuration file located at `~/.pemalas/config.json`:

```json
{
  "theme": "default",
  "fontSize": 14,
  "tabSize": 4,
  "wordWrap": false,
  "lineNumbers": true,
  "autoSave": false,
  "autoSaveDelay": 1000,
  "keyBindings": {
    "Ctrl+Q": "file.quit",
    "Ctrl+S": "file.save",
    "Ctrl+O": "file.open"
  },
  "aiAgents": {
    "defaultProvider": "openai",
    "providers": {
      "openai": {
        "apiKey": "your-api-key",
        "model": "gpt-3.5-turbo",
        "maxTokens": 2048,
        "temperature": 0.7
      }
    }
  }
}
```

## Key Bindings

### Default Key Bindings

- `Ctrl+Q`: Quit editor
- `Ctrl+S`: Save current file
- `Ctrl+O`: Open file
- `Ctrl+F`: Find
- `Ctrl+H`: Replace
- `Ctrl+Z`: Undo
- `Ctrl+Y`: Redo
- `Ctrl+C`: Copy
- `Ctrl+X`: Cut
- `Ctrl+V`: Paste

## Plugin Development

Create plugins using the Plugin API:

```typescript
import { Plugin, PluginAPI } from '@pemalas/editor';

export class MyPlugin extends Plugin {
  getName(): string {
    return 'my-plugin';
  }

  getVersion(): string {
    return '1.0.0';
  }

  async initialize(): Promise<void> {
    // Register commands
    this.registerCommand('my-plugin.hello', () => {
      this.showNotification('Hello from my plugin!');
    });

    // Listen to events
    this.on('bufferSaved', (buffer) => {
      console.log(`Buffer saved: ${buffer.filePath}`);
    });
  }

  async cleanup(): Promise<void> {
    // Cleanup resources
  }
}
```

## Commands

Pemalas supports a command system for extensibility:

### Built-in Commands

- `file.open [path]`: Open a file
- `file.save`: Save current file
- `file.saveAs [path]`: Save file as
- `file.quit`: Quit editor
- `edit.undo`: Undo last action
- `edit.redo`: Redo last action
- `edit.find [text]`: Find text
- `edit.replace [search] [replace]`: Replace text
- `plugin.list`: List all plugins
- `plugin.reload [name]`: Reload a plugin
- `help.commands`: Show available commands
- `help.keybindings`: Show key bindings

## Development

### Building from Source

```bash
git clone https://github.com/pemalas/editor.git
cd editor
npm install
npm run build
```

### Running in Development

```bash
npm run dev
```

### Testing

```bash
npm test
```

## Contributing

Contributions are welcome! Please read the [Contributing Guide](CONTRIBUTING.md) for details.

## License

MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- 📖 [Documentation](https://pemalas.github.io/editor)
- 🐛 [Issue Tracker](https://github.com/pemalas/editor/issues)
- 💬 [Discussions](https://github.com/pemalas/editor/discussions)