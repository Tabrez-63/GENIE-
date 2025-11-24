import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Message } from '../types';
import { Bot, User, Image as ImageIcon, Sparkles } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  onGenerateDiagram: (prompt: string) => void;
  isGeneratingDiagram: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onGenerateDiagram, isGeneratingDiagram }) => {
  const isUser = message.role === 'user';
  
  // Extract potential diagram suggestion
  const diagramRegex = /\[DIAGRAM SUGGESTION: (.*?)\]/;
  const diagramMatch = message.content.match(diagramRegex);
  const cleanContent = message.content.replace(diagramRegex, '').trim();
  const diagramPrompt = diagramMatch ? diagramMatch[1] : null;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
          {isUser ? <User size={18} className="text-white" /> : <Bot size={18} className="text-white" />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-5 py-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed overflow-hidden
            ${isUser 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
            }`}>
            
            {/* Thinking Indicator */}
            {message.isThinking && (
              <div className="flex items-center gap-2 text-gray-400 mb-2 text-xs italic">
                <Sparkles size={12} className="animate-pulse" />
                <span>Thinking deeply...</span>
              </div>
            )}

            {/* Attached Images (User) */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="mb-3 flex gap-2 flex-wrap">
                {message.attachments.map((src, idx) => (
                  <img key={idx} src={src} alt="attachment" className="w-32 h-32 object-cover rounded-lg border border-white/20" />
                ))}
              </div>
            )}

            {/* Text Content */}
            <div className={`markdown-content ${isUser ? 'text-white' : 'text-gray-800'}`}>
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  // Tailor components for better styling
                  h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 mt-4" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-3 text-indigo-700" {...props} />,
                  p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc ml-5 mb-3" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal ml-5 mb-3" {...props} />,
                  li: ({node, ...props}) => <li className="pl-1 mb-1" {...props} />,
                  code: ({node, className, children, ...props}) => {
                    const match = /language-(\w+)/.exec(className || '')
                    return match ? (
                       <code className="block bg-gray-900 text-gray-100 p-2 rounded text-xs overflow-x-auto my-2" {...props}>
                         {children}
                       </code>
                    ) : (
                      <code className="bg-gray-100 text-red-500 px-1 rounded text-xs font-mono" {...props}>
                        {children}
                      </code>
                    )
                  }
                }}
              >
                {cleanContent}
              </ReactMarkdown>
            </div>
            
            {/* Timestamp */}
            <div className={`text-[10px] mt-2 opacity-70 ${isUser ? 'text-indigo-100 text-right' : 'text-gray-400'}`}>
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {/* Diagram Generation Logic */}
          {!isUser && (
            <div className="mt-2 pl-2">
              {message.generatedImage ? (
                <div className="mt-2">
                   <p className="text-xs text-gray-500 mb-1 font-medium">Generated Diagram:</p>
                   <img src={message.generatedImage} alt="Generated Diagram" className="rounded-lg border border-gray-200 shadow-sm max-w-full md:max-w-md" />
                </div>
              ) : (
                diagramPrompt && (
                  <button 
                    onClick={() => onGenerateDiagram(diagramPrompt)}
                    disabled={isGeneratingDiagram}
                    className="flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
                  >
                    <ImageIcon size={14} />
                    {isGeneratingDiagram ? 'Drawing...' : 'Visualize this concept'}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;