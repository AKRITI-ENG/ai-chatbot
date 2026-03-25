import React from 'react';
import { User, Sparkles } from 'lucide-react';

const ChatMessage = ({ role, content, type = 'text', isLoading = false }) => {
  const isUser = role === 'user';

  return (
    <div className={`message-item ${isUser ? 'user' : 'ai'}`}>
      <div className={`message-avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
        {isUser ? <User size={16} color="white" /> : <Sparkles size={16} color="white" />}
      </div>

      <div className="message-content">
        {isLoading ? (
          <div className="typing-indicator">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        ) : type === 'image' ? (
          <img src={content} alt="AI Generated" className="generated-image" />
        ) : (
          <div className="message-bubble">{content}</div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
