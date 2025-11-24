import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, X } from 'lucide-react';
import { Message, Subject } from '../types';
import MessageBubble from './MessageBubble';
import { streamGeminiResponse, generateDiagram } from '../services/gemini';

interface ChatInterfaceProps {
  subject: Subject;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ subject }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: `Hello! I'm Genie, your AI study companion for **${subject}**. \n\nAsk me a question, paste a problem, or ask for a concept breakdown. I'm ready to help you learn!`,
      timestamp: Date.now(),
      subject: subject
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [isGeneratingDiagram, setIsGeneratingDiagram] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Reset chat on subject change (optional, but good for context clearing)
  useEffect(() => {
    setMessages([{
        id: `welcome-${subject}`,
        role: 'model',
        content: `Switched to **${subject}**. How can I assist you with this subject?`,
        timestamp: Date.now(),
        subject: subject
    }]);
    setAttachments([]);
  }, [subject]);

  const handleSend = async () => {
    if ((!inputValue.trim() && attachments.length === 0) || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now(),
      subject: subject,
      attachments: [...attachments]
    };

    // Update UI with user message immediately
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setAttachments([]);
    setIsLoading(true);

    // Placeholder for bot response
    const botMsgId = 'bot-' + Date.now();
    setMessages(prev => [...prev, {
      id: botMsgId,
      role: 'model',
      content: '', // Start empty for streaming
      timestamp: Date.now(),
      subject: subject
    }]);

    try {
      const stream = streamGeminiResponse(updatedMessages, userMsg.content, subject, userMsg.attachments);
      let fullContent = '';

      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === botMsgId 
            ? { ...msg, content: fullContent } 
            : msg
        ));
      }
    } catch (error) {
      console.error("Error generating response:", error);
      // Remove the empty bot message on failure
      setMessages(prev => prev.filter(m => m.id !== botMsgId));
      alert("Failed to get response. Please check your connection or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachments(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateDiagram = async (prompt: string) => {
    if (isGeneratingDiagram) return;
    setIsGeneratingDiagram(true);
    
    // Find the last model message to update
    const lastModelMsgIndex = messages.findLastIndex(m => m.role === 'model');
    if (lastModelMsgIndex === -1) return;

    try {
      const imageUrl = await generateDiagram(prompt);
      
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[lastModelMsgIndex] = {
          ...newMessages[lastModelMsgIndex],
          generatedImage: imageUrl
        };
        return newMessages;
      });
    } catch (e) {
      console.error("Failed to generate diagram");
    } finally {
      setIsGeneratingDiagram(false);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 pb-32">
        <div className="max-w-4xl mx-auto">
          {messages.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              onGenerateDiagram={handleGenerateDiagram}
              isGeneratingDiagram={isGeneratingDiagram}
            />
          ))}
          {/* Show a small loader only if we are loading but have no content yet (waiting for stream start) */}
          {isLoading && messages[messages.length - 1]?.role === 'model' && !messages[messages.length - 1]?.content && (
            <div className="flex items-center gap-2 text-gray-400 text-sm ml-12 animate-pulse">
              <Loader2 size={16} className="animate-spin" />
              <span>Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          
          {/* Attachments Preview */}
          {attachments.length > 0 && (
            <div className="flex gap-3 mb-3 overflow-x-auto py-2">
              {attachments.map((src, i) => (
                <div key={i} className="relative group">
                  <img src={src} alt="upload preview" className="h-20 w-20 object-cover rounded-md border border-gray-200" />
                  <button 
                    onClick={() => removeAttachment(i)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-200 focus-within:border-indigo-400 transition-all">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-400 hover:text-indigo-600 transition-colors rounded-full hover:bg-white"
              title="Attach Image"
            >
              <Paperclip size={20} />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
            
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`Ask a question in ${subject}... (e.g., "Solve for x", "Explain Quantum Entanglement")`}
              className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 py-2 text-gray-700 placeholder-gray-400"
              rows={1}
              style={{ minHeight: '44px' }}
            />

            <button
              onClick={handleSend}
              disabled={(!inputValue && attachments.length === 0) || isLoading}
              className={`p-2 rounded-xl flex items-center justify-center transition-all duration-200
                ${(!inputValue && attachments.length === 0) || isLoading 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md transform active:scale-95'
                }`}
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
          <div className="text-center mt-2 text-xs text-gray-400">
             Genie may produce inaccurate information. Double-check important calculations.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;