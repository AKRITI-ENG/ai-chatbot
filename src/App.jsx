import React, { useState, useRef, useEffect } from 'react';
import ChatMessage from './components/ChatMessage';
import InputBox from './components/InputBox';
import { Sparkles } from 'lucide-react';
import './App.css';

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;

const SYSTEM_PROMPT = {
  role: 'system',
  content: 'You are a helpful AI assistant. Keep responses concise and well-formatted.'
};

const SUGGESTIONS = [
  'Explain quantum computing',
  'Write a poem about the moon',
  'What is machine learning?',
  'Tell me a fun fact',
];

function App() {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (text) => {
    const userMessage = { role: 'user', content: text, type: 'text' };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsTyping(true);
    setError(null);

    const apiMessages = newMessages
      .filter(m => m.type === 'text')
      .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));

    try {
      const response = await fetch(
        'https://router.huggingface.co/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'Qwen/Qwen2.5-72B-Instruct',
            messages: [SYSTEM_PROMPT, ...apiMessages],
            max_tokens: 500
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `API error ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: aiResponse, type: 'text' }
      ]);
    } catch (err) {
      console.error(err);
      setError(`Failed to get response: ${err.message}`);
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateImage = async (prompt) => {
    const userMessage = { role: 'user', content: `🎨 Generate image: ${prompt}`, type: 'text' };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    setError(null);

    try {
      const response = await fetch(
        'https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ inputs: prompt })
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API error ${response.status}: ${errText.substring(0, 100)}`);
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: imageUrl, type: 'image' }
      ]);
    } catch (err) {
      console.error(err);
      setError(`Image generation failed: ${err.message}`);
    } finally {
      setIsTyping(false);
    }
  };

  const showWelcome = messages.length === 0 && !isTyping;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-logo">
          <Sparkles size={20} color="white" />
        </div>
        <div>
          <div className="app-title">AI Assistant</div>
          <div className="app-subtitle">Powered by Qwen & Stable Diffusion</div>
        </div>
      </header>

      <div className="chat-window">
        <div className="chat-history">
          {showWelcome && (
            <div className="welcome-screen">
              <div className="welcome-icon">
                <Sparkles size={28} color="white" />
              </div>
              <h1 className="welcome-title">How can I help you today?</h1>
              <p className="welcome-desc">
                Ask me anything or generate images from text prompts. I'm here to assist!
              </p>
              <div className="suggestion-chips">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    className="suggestion-chip"
                    onClick={() => handleSendMessage(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <ChatMessage
              key={index}
              role={msg.role}
              content={msg.content}
              type={msg.type}
            />
          ))}
          {isTyping && (
            <ChatMessage role="assistant" isLoading={true} />
          )}
          {error && (
            <div className="error-message">{error}</div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <InputBox
          onSendMessage={handleSendMessage}
          onGenerateImage={handleGenerateImage}
          isGenerating={isTyping}
        />
      </div>
    </div>
  );
}

export default App;
