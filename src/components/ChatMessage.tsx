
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
        <Avatar className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500">
          <AvatarFallback className="bg-transparent">
            <img src="../../public/Screenshot 2025-06-19 at 13.48.28.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
        message.isUser 
          ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white ml-auto" 
          : "bg-white/10 backdrop-blur-sm text-white border border-white/20"
      )}>
        <p className="whitespace-pre-wrap">{message.text}</p>
        <div className={cn(
          "text-xs mt-2 opacity-70",
          message.isUser ? "text-purple-100" : "text-gray-300"
        )}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {message.isUser && (
        <Avatar className="w-8 h-8 bg-gradient-to-r from-blue-500 to-emerald-500">
          <AvatarFallback className="bg-transparent">
            <User className="w-4 h-4 text-white" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export default ChatMessage;
