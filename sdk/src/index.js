// @ts-check

import { ChatbotView } from './views/chatBotView.js';
import { PromptService } from './services/promptService.js'
import { ChatbotController } from './controllers/chatBotController.js';

(async () => {
    const root = new URL('../../', import.meta.url);
    // @ts-ignore
    const fromMainProject = (path) => new URL(path, root).toString();

    const [css, html, config, llmsTxt] = await Promise.all([
        fetch(fromMainProject('./sdk/engide-chatbot.css')).then(r => r.text()),
        fetch(fromMainProject('./sdk/engide-chatbot.html')).then(r => r.text()),
        fetch('./botData/chatbot-config.json').then(r => r.json()),
        fetch(fromMainProject('llms.txt')).then(r => r.text()),
    ]);

    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    // Usa diretamente o llms.txt como system prompt
    const systemPrompt = llmsTxt;

    console.log('📝 System prompt carregado, tamanho:', systemPrompt.length);
    console.log('📄 llms.txt carregado, tamanho:', llmsTxt.length);

    const promptService = new PromptService();
    const chatbotView = new ChatbotView(config);
    const controller = new ChatbotController({ chatbotView, promptService });

    await controller.init({
        firstBotMessage: config.welcomeBubble || "Olá! Como posso ajudar sua empresa hoje?",
        text: systemPrompt,
    });

    console.log('✅ Chatbot inicializado com sucesso!');
})();