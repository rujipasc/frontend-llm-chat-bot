
import { Bot, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ChatHeader = () => {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
              <img src="../../public/Screenshot 2025-06-19 at 13.48.28.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
            </div>
            <div>
              <h1 className="text-gray-900 font-semibold text-lg">ป้าข้างบ้าน</h1>
              <p className="text-gray-600 text-sm">Online • Ready to help</p>
            </div>
          </div>
          
          <Button variant="ghost" size="sm" className="">
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
