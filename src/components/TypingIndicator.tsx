
import { Bot } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const TypingIndicator = () => {
  return (
    <div className="flex gap-3 animate-fade-in">
      <Avatar className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500">
        <AvatarFallback className="bg-transparent">
          <img src="../../public/Screenshot 2025-06-19 at 13.48.28.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
        </AvatarFallback>
      </Avatar>
      
      <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3">
        <div className="flex gap-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
