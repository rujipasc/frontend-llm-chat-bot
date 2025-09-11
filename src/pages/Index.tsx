
import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import ChatMessage from '@/components/ChatMessage';
import TypingIndicator from '@/components/TypingIndicator';
import ChatHeader from '@/components/ChatHeader';
import { useAuth } from '@/hooks/use-auth';
import { useI18n } from '@/i18n/I18nProvider';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const Index = () => {
  const { displayName, authFetch } = useAuth();
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Initialize greeting including user's name/email
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'greet-1',
          text: displayName
            ? t('chat.greet.withName', { name: displayName })
            : t('chat.greet.generic'),
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayName, lang]);

  // If profile loads later and the first message is the greeting, update it to include the name.
  useEffect(() => {
    if (messages.length > 0 && messages[0]?.id === 'greet-1' && displayName) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          text: t('chat.greet.withName', { name: displayName }),
        };
        return updated;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayName, lang]);

 // Backend fallback (for safety if API fails)
 const generateBotResponse = (userMessage: string): string => {
  const msg = userMessage.toLowerCase();

  if (msg.includes('hello') || msg.includes('ดี') || msg.includes('สวัสดี')) {
    return "หวัดดีจ้ะลูก! ทักมาขนาดนี้ มีอะไรให้ป้าช่วยรึเปล่า ป้าพร้อมเม้าท์และให้คำแนะนำนะ 😄";
  }

  if (msg.includes('help') || msg.includes('ช่วย') || msg.includes('ยังไง')) {
    return "โอ๊ยยย ถ้าต้องการความช่วยเหลือ บอกป้ามาได้เลยลูก! ป้าสู้ไม่ถอยนะ จะหาคำตอบให้สุดใจ 💪🏼✨";
  }

  if (msg.includes('เวลา') || msg.includes('เปิด')) {
    return "เรื่องเวลานี่สำคัญเลยนะลูก ป้าแนะนำให้เผื่อเวลาไว้เสมอ สายนิดเดียวคนก็เมาท์ทั้งซอยแล้ว!";
  }

  if (msg.includes('ราคา') || msg.includes('แพง') || msg.includes('ถูก')) {
    return "สมัยก่อนป้าซื้อของบาทเดียวได้ตั้งหลายอย่าง เดี๋ยวนี้เหรอ...แค่หายใจก็หมดไปเป็นร้อยละลูก!";
  }
  if (msg.includes('อาหาร') || msg.includes('กิน') || msg.includes('หิว')) {
    return "เรื่องกินนี่ป้าไม่เคยพลาดเลยนะลูก! ถามป้าได้ทุกอย่าง ตั้งแต่ข้าวเหนียวหมูปิ้งยันส้มตำ!";
  }

  if (msg.includes('งาน') || msg.includes('ทำงาน') || msg.includes('เหนื่อย')) {
    return "งานน่ะมันต้องทำ แต่ถ้าเหนื่อยมาก ป้าขอแนะนำให้พักผ่อนบ้างนะลูก! นอนหลับฝันดีแล้วค่อยลุยต่อ!";
  }

  if (msg.includes('ความรัก') || msg.includes('แฟน') || msg.includes('อกหัก')) {
    return "เรื่องความรักนี่ป้าเป็นเซียนเลยนะลูก! ถ้าอกหัก ป้าขอแนะนำให้ไปกินไอติมแล้วร้องไห้ให้เต็มที่ก่อนนะ 🍦😭";
  }

  if (msg.includes('สุขภาพ') || msg.includes('ป่วย') || msg.includes('เจ็บ')) {
    return "สุขภาพสำคัญมากนะลูก! ป้าขอแนะนำให้กินผักเยอะ ๆ ออกกำลังกายบ้าง แล้วอย่าลืมไปหาหมอถ้าไม่สบาย!";
  }

  if (msg.includes('ท่องเที่ยว') || msg.includes('เที่ยว') || msg.includes('ไปไหน')) {
    return "ป้าชอบเที่ยวมากนะลูก! ถ้าอยากไปไหน บอกป้าได้เลย ป้าจะพาไปกินของอร่อย ๆ และถ่ายรูปสวย ๆ ด้วย 📸🌍";
  }

  if (msg.includes('เทคโนโลยี') || msg.includes('มือถือ') || msg.includes('คอมพิวเตอร์')) {
    return "เรื่องเทคโนโลยี ป้าก็พอรู้บ้างนะลูก! ถ้ามีปัญหาอะไร บอกป้าได้เลย ป้าจะช่วยหาคำตอบให้!";
  }

  if (msg.includes('การศึกษา') || msg.includes('เรียน') || msg.includes('สอบ')) {
    return "การศึกษาเป็นเรื่องสำคัญนะลูก! ถ้าอยากได้คำแนะนำเรื่องเรียน ป้าพร้อมช่วยเต็มที่เลย!";
  }

  // fallback แบบสุ่มถ้ายังไม่เข้าเงื่อนไขใด ๆ
  const fallbackResponses = [
    "หื้มม...คำถามแบบนี้ ป้าต้องขอตั้งสติก่อนตอบนะลูก 😌",
    "โอ๊ย! ถามอะไรยากกว่าเลือกชุดไปตลาดอีกนะเนี่ย 😂",
    "ป้าขอเวลาชงกาแฟก่อน แล้วจะมาตอบให้อย่างจุก ☕️",
    "คำถามแบบนี้ ถามป้าได้เลย ป้าผ่านมาหมดแล้วลูก!",
    "อุ๊ยตายว้ายกรี๊ด! นี่มันคำถามระดับนางงามจักรวาลเลยนะลูก 😮",
    "ใจเย็น ๆ นะลูก เดี๋ยวป้าขอเปิดแว่นก่อนจะได้ตอบถูก 👓",
    "อื้ม...ถ้าเป็นสมัยป้าเมื่อก่อนนะ เรื่องแบบนี้ต้องใช้ไม้เรียวแล้ว!",
    "ถามดีมีรางวัล แต่รางวัลคือคำตอบจากป้านะลูก 💁🏻‍♀️",
    "ป้าไม่ได้อวดนะ...แต่ป้าก็เคยผ่านช่วงแบบนี้มาแล้ว 3 รอบ 😏",
    "อุ๊ย! เดี๋ยวขอเปิดเฟซบุ๊กกลุ่มแม่บ้านก่อน ป้าจะไปหาคำตอบให้!"
  ];

  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
};

  const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    inputRef.current?.blur(); 
    setIsTyping(true);

    try {
      const res = await authFetch(`${API_BASE_URL}/chat/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: inputMessage }),
      });
      let answer = '';
      try {
        const data = await res.json();
        answer = (data && (data.answer || (data.ok && data.answer))) || '';
      } catch (_) {
        // ignore json parse error
      }
      if (!res.ok || !answer) {
        answer = generateBotResponse(inputMessage) || t('chat.fallback');
      }
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: answer,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    } catch (e) {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: t('chat.fallback'),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 flex flex-col">
      <ChatHeader />
      
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 py-6">
        {/* Chat Messages */}
        <Card className="flex-1 bg-white border border-gray-200 shadow-xl overflow-hidden">
          <div className="h-full flex flex-col">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-gray-200 bg-white">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  {/* <Input
                    ref={inputRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:bg-white/10 transition-all duration-300 pr-12"
                    disabled={isTyping}
                  /> */}
                <Input
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  enterKeyHint="send"
                  inputMode="text"
                  placeholder={t('chat.inputPlaceholder')}
                  className="transition-all duration-300 pr-12"
                  disabled={isTyping}
                />
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                  className="transition-all duration-300 shadow-lg"
                  size="default"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Index;
