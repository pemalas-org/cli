/**
 * Claude AI Agent Plugin for Pemalas Editor
 */

import { AIAgentPlugin, CodeAnalysisResult } from '@pemalas/editor';
import Anthropic from '@anthropic-ai/sdk';

export class ClaudePlugin extends AIAgentPlugin {
    private anthropic: Anthropic | null = null;
    private apiKey: string = '';
    private model: string = 'claude-3-sonnet-20240229';

    getName(): string {
        return 'claude';
    }

    getVersion(): string {
        return '1.0.0';
    }

    getDescription(): string {
        return 'Claude AI agent plugin for intelligent code assistance';
    }

    getAuthor(): string {
        return 'Pemalas Team';
    }

    async initialize(): Promise<void> {
        // Get configuration
        const config = this.getEditor().getConfigManager().getNested('aiAgents.providers.claude') || {};

        this.apiKey = config.apiKey || process.env.ANTHROPIC_API_KEY || '';
        this.model = config.model || 'claude-3-sonnet-20240229';

        if (!this.apiKey) {
            this.showNotification('Claude API key not configured. Please set ANTHROPIC_API_KEY environment variable or configure in settings.', 'warning');
            return;
        }

        // Initialize Anthropic client
        this.anthropic = new Anthropic({
            apiKey: this.apiKey
        });

        // Register commands
        this.registerCommand('claude.complete', this.handleCompletion.bind(this));
        this.registerCommand('claude.analyze', this.handleAnalyze.bind(this));
        this.registerCommand('claude.explain', this.handleExplain.bind(this));
        this.registerCommand('claude.refactor', this.handleRefactor.bind(this));
        this.registerCommand('claude.generate', this.handleGenerate.bind(this));

        this.setEnabled(true);
        this.showNotification('Claude plugin initialized successfully', 'info');
    }

    async cleanup(): Promise<void> {
        this.anthropic = null;
        this.setEnabled(false);
    }

    async processText(input: string, context?: any): Promise<string[]> {
        if (!this.anthropic) {
            return [];
        }

        try {
            const message = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 1000,
                messages: [
                    {
                        role: 'user',
                        content: `Provide code completion suggestions for the following code:\n\n${input}`
                    }
                ]
            });

            const response = message.content[0];
            if (response.type === 'text') {
                const lines = response.text.split('\n').filter(line => line.trim());
                return lines.slice(0, 5); // Return top 5 suggestions
            }
        } catch (error) {
            console.error('Claude API error:', error);
            this.showNotification('Failed to get suggestions from Claude', 'error');
        }

        return [];
    }

    async generateCompletion(code: string, position: { line: number; column: number }): Promise<string[]> {
        if (!this.anthropic) {
            return [];
        }

        const lines = code.split('\n');
        const currentLine = lines[position.line] || '';
        const beforeCursor = currentLine.substring(0, position.column);
        const afterCursor = currentLine.substring(position.column);

        const prompt = `Complete the following code at cursor position ${position.line}:${position.column}:

\`\`\`
${beforeCursor}█${afterCursor}
\`\`\`

Provide 3-5 completion suggestions.`;

        try {
            const message = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 500,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            });

            const response = message.content[0];
            if (response.type === 'text') {
                const suggestions = response.text.split('\n')
                    .filter(line => line.trim())
                    .map(line => line.replace(/^\d+\.\s*/, '')) // Remove numbering
                    .slice(0, 5);

                return suggestions;
            }
        } catch (error) {
            console.error('Claude completion error:', error);
        }

        return [];
    }

    async analyzeCode(code: string, language: string): Promise<CodeAnalysisResult> {
        if (!this.anthropic) {
            return {
                suggestions: [],
                errors: [],
                warnings: [],
                improvements: []
            };
        }

        const prompt = `Analyze the following ${language} code and provide:

1. Code improvement suggestions
2. Potential errors or issues
3. Warnings about problematic patterns
4. Best practices recommendations

\`\`\`${language}
${code}
\`\`\`

Format your response as JSON:
{
  "suggestions": ["suggestion 1", "suggestion 2"],
  "errors": ["error 1", "error 2"],
  "warnings": ["warning 1", "warning 2"],
  "improvements": ["improvement 1", "improvement 2"]
}`;

        try {
            const message = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 1000,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            });

            const response = message.content[0];
            if (response.type === 'text') {
                try {
                    const analysis = JSON.parse(response.text);
                    return {
                        suggestions: analysis.suggestions || [],
                        errors: analysis.errors || [],
                        warnings: analysis.warnings || [],
                        improvements: analysis.improvements || []
                    };
                } catch {
                    // Fallback if JSON parsing fails
                    return {
                        suggestions: [response.text],
                        errors: [],
                        warnings: [],
                        improvements: []
                    };
                }
            }
        } catch (error) {
            console.error('Claude analysis error:', error);
        }

        return {
            suggestions: [],
            errors: [],
            warnings: [],
            improvements: []
        };
    }

    async executeCommand(command: string, args: any[]): Promise<any> {
        switch (command) {
            case 'complete':
                return await this.handleCompletion(args[0]);
            case 'analyze':
                return await this.handleAnalyze();
            case 'explain':
                return await this.handleExplain(args[0]);
            case 'refactor':
                return await this.handleRefactor(args[0]);
            case 'generate':
                return await this.handleGenerate(args[0], args[1]);
            default:
                throw new Error(`Unknown command: ${command}`);
        }
    }

    private async handleCompletion(context?: string): Promise<void> {
        const buffer = this.getActiveBuffer();
        if (!buffer) {
            this.showNotification('No active buffer', 'warning');
            return;
        }

        const content = buffer.getContent();
        const cursor = buffer.getCursor();
        const completions = await this.generateCompletion(content, cursor);

        if (completions.length > 0) {
            // Show completions to user (implementation would show in UI)
            this.showNotification(`Found ${completions.length} completions`, 'info');
            console.log('Completions:', completions);
        } else {
            this.showNotification('No completions found', 'info');
        }
    }

    private async handleAnalyze(): Promise<void> {
        const buffer = this.getActiveBuffer();
        if (!buffer) {
            this.showNotification('No active buffer', 'warning');
            return;
        }

        const content = buffer.getContent();
        const language = this.detectLanguage(buffer.filePath);
        const analysis = await this.analyzeCode(content, language);

        if (analysis.suggestions.length > 0 || analysis.errors.length > 0 ||
            analysis.warnings.length > 0 || analysis.improvements.length > 0) {
            this.showNotification('Code analysis complete', 'info');
            console.log('Analysis:', analysis);
        } else {
            this.showNotification('No issues found', 'info');
        }
    }

    private async handleExplain(code?: string): Promise<void> {
        if (!this.anthropic) {
            this.showNotification('Claude not configured', 'error');
            return;
        }

        const buffer = this.getActiveBuffer();
        if (!buffer) {
            this.showNotification('No active buffer', 'warning');
            return;
        }

        const content = code || buffer.getSelectedContent() || buffer.getContent();

        try {
            const message = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 1000,
                messages: [
                    {
                        role: 'user',
                        content: `Explain the following code:\n\n\`\`\`\n${content}\n\`\`\``
                    }
                ]
            });

            const response = message.content[0];
            if (response.type === 'text') {
                this.showNotification('Code explanation generated', 'info');
                console.log('Explanation:', response.text);
            }
        } catch (error) {
            console.error('Claude explain error:', error);
            this.showNotification('Failed to explain code', 'error');
        }
    }

    private async handleRefactor(code?: string): Promise<void> {
        if (!this.anthropic) {
            this.showNotification('Claude not configured', 'error');
            return;
        }

        const buffer = this.getActiveBuffer();
        if (!buffer) {
            this.showNotification('No active buffer', 'warning');
            return;
        }

        const content = code || buffer.getSelectedContent() || buffer.getContent();

        try {
            const message = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 2000,
                messages: [
                    {
                        role: 'user',
                        content: `Refactor the following code to improve readability, performance, and maintainability:\n\n\`\`\`\n${content}\n\`\`\``
                    }
                ]
            });

            const response = message.content[0];
            if (response.type === 'text') {
                this.showNotification('Code refactored', 'info');
                console.log('Refactored code:', response.text);
            }
        } catch (error) {
            console.error('Claude refactor error:', error);
            this.showNotification('Failed to refactor code', 'error');
        }
    }

    private async handleGenerate(prompt: string, language?: string): Promise<void> {
        if (!this.anthropic) {
            this.showNotification('Claude not configured', 'error');
            return;
        }

        if (!prompt) {
            this.showNotification('Prompt is required', 'warning');
            return;
        }

        const targetLanguage = language || 'javascript';

        try {
            const message = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 2000,
                messages: [
                    {
                        role: 'user',
                        content: `Generate ${targetLanguage} code for the following request:\n\n${prompt}`
                    }
                ]
            });

            const response = message.content[0];
            if (response.type === 'text') {
                this.showNotification('Code generated', 'info');
                console.log('Generated code:', response.text);
            }
        } catch (error) {
            console.error('Claude generate error:', error);
            this.showNotification('Failed to generate code', 'error');
        }
    }

    private detectLanguage(filePath?: string): string {
        if (!filePath) return 'text';

        const ext = filePath.split('.').pop()?.toLowerCase();
        const languageMap: Record<string, string> = {
            'js': 'javascript',
            'ts': 'typescript',
            'jsx': 'javascript',
            'tsx': 'typescript',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c',
            'cs': 'csharp',
            'go': 'go',
            'rs': 'rust',
            'php': 'php',
            'rb': 'ruby',
            'swift': 'swift',
            'kt': 'kotlin',
            'html': 'html',
            'css': 'css',
            'json': 'json',
            'xml': 'xml',
            'yaml': 'yaml',
            'yml': 'yaml',
            'md': 'markdown',
            'sql': 'sql'
        };

        return languageMap[ext || ''] || 'text';
    }
}

// Export the plugin
export default ClaudePlugin;