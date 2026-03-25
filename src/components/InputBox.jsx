import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

const InputBox = ({ onSendMessage, onGenerateImage, isGenerating }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '48px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    if (input.trim() && !isGenerating) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleImageGen = () => {
    if (input.trim() && !isGenerating) {
      onGenerateImage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="input-container">
      <div className="input-wrapper">
        <textarea
          ref={textareaRef}
          className="chat-input"
          placeholder="Type a message or image prompt..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isGenerating}
          rows={1}
        />
        <button 
          className="icon-btn primary" 
          onClick={handleSubmit}
          disabled={!input.trim() || isGenerating}
          title="Send Message"
        >
          <Send size={20} />
        </button>
      </div>
      <button
        className="generate-image-btn"
        onClick={handleImageGen}
        disabled={!input.trim() || isGenerating}
      >
        🎨 Generate Image
      </button>
    </div>
  );
};

export default InputBox;
