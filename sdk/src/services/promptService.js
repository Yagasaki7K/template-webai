// @ts-nocheck

export class PromptService {
    #messages = [];
    #session = null;
    #isInitialized = false;
    #systemPrompt = '';

    async init(initialPrompts) {
        if (!window.LanguageModel) {
            console.error('❌ LanguageModel API não disponível');
            return false;
        }

        try {
            this.#systemPrompt = initialPrompts || 'Você é um assistente útil.';

            // Armazena apenas o system prompt separadamente
            this.#messages = [];

            return await this.#createSession();
        } catch (error) {
            console.error('❌ Erro na inicialização:', error);
            this.#isInitialized = false;
            this.#session = null;
            return false;
        }
    }

    async #createSession() {
        try {
        // Cria a sessão com o system prompt
            this.#session = await LanguageModel.create({
                systemPrompt: this.#systemPrompt,
                expectedInputLanguages: ['pt']
            });

            this.#isInitialized = true;
            console.log('✅ Sessão de IA criada com sucesso');
            return true;
        } catch (error) {
            console.error('❌ Erro ao criar sessão:', error);
            this.#isInitialized = false;
            this.#session = null;
            return false;
        }
    }

    async *prompt(text, signal) {
        if (!this.#isInitialized || !this.#session) {
            throw new Error('Sessão de IA não inicializada');
        }

        try {
            // Adiciona a mensagem do usuário ao histórico
            this.#messages.push({
                role: 'user',
                content: text,
            });

            // Passa apenas as mensagens do usuário (sem o system prompt)
            const stream = await this.#session.promptStreaming(this.#messages, {
                signal: signal,
            });

            let fullResponse = '';
            for await (const chunk of stream) {
                fullResponse += chunk;
                yield chunk;
            }

            // Adiciona a resposta ao histórico
            this.#messages.push({
                role: 'assistant',
                content: fullResponse,
            });

        } catch (error) {
            if (error.name === 'AbortError') {
                throw error;
            }
            console.error('❌ Erro no prompt:', error);
            throw error;
        }
    }

    isReady() {
        return this.#isInitialized && this.#session !== null;
    }

    async destroy() {
        if (this.#session) {
            try {
                await this.#session.destroy();
                console.log('🗑️ Sessão destruída');
            } catch (error) {
                console.error('❌ Erro ao destruir sessão:', error);
            }
            this.#session = null;
            this.#isInitialized = false;
            this.#messages = [];
            this.#systemPrompt = '';
        }
    }
}