
import { Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatMessageProps {
  message: Message;
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  return (
    <div className={cn(
      "flex gap-3 animate-fade-in",
      message.isUser ? "justify-end" : "justify-start"
    )}>
      {!message.isUser && (
        <Avatar className="w-8 h-8 bg-red-600">
          <AvatarFallback className="bg-transparent">
            <img src="../../public/Screenshot 2025-06-19 at 13.48.28.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
        message.isUser 
          ? "bg-red-600 text-white ml-auto" 
          : "bg-gray-100 text-gray-900 border border-gray-200"
      )}>
        <p className="whitespace-pre-wrap">{message.text}</p>
        <div className={cn(
          "text-xs mt-2 opacity-70",
          message.isUser ? "text-red-100" : "text-gray-600"
        )}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {message.isUser && (
        <Avatar className="w-8 h-8 bg-gray-300">
          <AvatarFallback className="bg-transparent">
            <User className="w-4 h-4 text-gray-700" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export default ChatMessage;
