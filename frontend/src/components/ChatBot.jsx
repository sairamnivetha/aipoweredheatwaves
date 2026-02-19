import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { postChat, postTriggerAlert } from '../api';
import useStore from '../store';

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hello! I\'m ClimateBot 🌍 Ask me about heatwave risk, safety tips, hospitals, or cooling centers. I support English, Tamil (தமிழ்), and Hindi (हिंदी).' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const { selectedCity, dashboard, setAlertData } = useStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const riskLevel = dashboard?.prediction?.risk_level || 'MODERATE';

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    // Check for alert trigger
    if (userMsg.toLowerCase().includes('trigger alert') || userMsg.toLowerCase().includes('send alert')) {
      try {
        const res = await postTriggerAlert(selectedCity);
        setAlertData(res.data);
        setMessages((prev) => [
          ...prev,
          { role: 'bot', text: `🚨 Emergency alert triggered for ${selectedCity}! Alert ID: ${res.data.alert_id}. Notifications sent to local authorities.` },
        ]);
      } catch {
        setMessages((prev) => [...prev, { role: 'bot', text: 'Failed to trigger alert. Please try again.' }]);
      }
      setLoading(false);
      return;
    }

    try {
      const res = await postChat({ message: userMsg, city: selectedCity, risk_level: riskLevel });
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: res.data.response, lang: res.data.detected_language },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'bot', text: 'Sorry, something went wrong. Please try again.' }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full
                   bg-gradient-to-br from-orange-500 to-red-500 text-white
                   shadow-lg shadow-orange-500/30 flex items-center justify-center
                   text-2xl hover:scale-110 transition-transform"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? '✕' : '🤖'}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-96 h-[500px] glass rounded-2xl
                       flex flex-col overflow-hidden shadow-2xl border border-white/10"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white">
              <h3 className="font-bold text-sm">🤖 ClimateBot</h3>
              <p className="text-xs opacity-80">
                {selectedCity} • {riskLevel} Risk
              </p>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-orange-500 text-white rounded-br-md'
                        : 'bg-white/10 rounded-bl-md'
                    }`}
                  >
                    {msg.text}
                    {msg.lang && msg.lang !== 'en' && (
                      <span className="block text-[10px] opacity-50 mt-1">
                        {msg.lang === 'ta' ? 'தமிழ்' : 'हिंदी'}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 bg-white/10 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="px-3 py-2 flex gap-2 overflow-x-auto text-xs border-t border-white/10">
              {['What is the risk?', 'Safety tips', 'Nearest hospital', 'Trigger alert'].map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full bg-white/10 hover:bg-orange-500/30
                             transition whitespace-nowrap"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/10 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/10
                           focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-500
                           text-white font-semibold text-sm disabled:opacity-50 transition"
              >
                ➤
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
