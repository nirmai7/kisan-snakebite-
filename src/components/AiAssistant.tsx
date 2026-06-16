import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, MessageCircle, AlertCircle, RefreshCw } from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  "What is the first aid for a Cobra bite?",
  "How can I tell if a snake bite is venomous?",
  "Should I tie a rope above a viper snakebite?",
  "Where are vipers usually active during harvest?"
];

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Namaste! I am Kisan Rakshak AI, your snake safety assistant. Ask me anything about identifying snakes, symptoms, or rural first aid. If this is an emergency, please trigger the red SOS button immediately!",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    setErrorText("");
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          // Extract plain text history to support conversational context
          history: messages.map((m) => `${m.sender}: ${m.text}`),
        }),
      });

      const data = await response.json();
      if (data.success && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: data.reply,
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error(data.error || "Support channel busy.");
      }
    } catch (err: any) {
      console.error("AI assistant message error:", err);
      setErrorText("Connection issue. Showing offline fallback guide...");
      
      // Auto offline fallback answer for basic rural queries
      let fallbackText = "I am operating in emergency local mode. Secure the bitten limb immediately, apply zero tourniquets or cuts, and locate nearby clinics with stock directly in the Clinics & Directions map tab. Call community responders right away!";
      if (text.toLowerCase().includes("tourniquet") || text.toLowerCase().includes("rope") || text.toLowerCase().includes("tie")) {
        fallbackText = "⚠️ CRITICAL SAFETY WARNING: DO NOT tie a tight rope or tourniquet around the limb! This cuts off blood supply, causing rapid tissue starvation and can result in amputation. Wrap with a broad flat bandage and keep the limb completely still.";
      } else if (text.toLowerCase().includes("cobra") || text.toLowerCase().includes("first aid")) {
        fallbackText = "🐍 COBRA FIRST AID: Keep the victim completely still. Do not let them walk. Use a broad bandage to wrap the limb gently. Cover the bite, support the limb with splints, and transfer immediately to Marathi Rural clinic.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: fallbackText,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] border-2 border-slate-200 shadow-sm flex flex-col h-[520px] overflow-hidden" id="ai-assistant-section">
      {/* Assistant Header */}
      <div className="bg-slate-950 text-white p-5 flex items-center justify-between border-b-2 border-slate-900">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-600 rounded-2xl text-white shadow-md">
            <Sparkles className="w-5 h-5 text-emerald-100" />
          </div>
          <div>
            <h3 className="font-black text-sm font-sans tracking-tight uppercase">Kisan AI Assistant</h3>
            <p className="text-[10px] text-emerald-400 font-bold font-mono tracking-wider">⚡ OFFLINE FIELD GUIDANCES</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] bg-slate-900 text-slate-300 font-black uppercase px-3 py-1.5 rounded-full border border-slate-800 tracking-wider">
            satellite link active
          </span>
        </div>
      </div>

      {/* Messages Body */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
            }`}
          >
            <div
              className={`p-4 rounded-2xl text-xs leading-relaxed font-sans font-medium ${
                msg.sender === "user"
                  ? "bg-slate-950 text-white rounded-tr-none border-2 border-slate-900 shadow-md"
                  : "bg-white text-slate-805 border-2 border-slate-200 shadow-sm rounded-tl-none"
              }`}
            >
              {msg.text.split("\n").map((line, idx) => (
                <p key={idx} className={idx > 0 ? "mt-2" : ""}>{line}</p>
              ))}
            </div>
            <span className="text-[9px] text-slate-400 font-mono mt-1">
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border max-w-xs p-3 rounded-2xl">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
            <span>AI safety agent is thinking...</span>
          </div>
        )}
        {errorText && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Recommended Triggers */}
      <div className="p-4 bg-slate-100 border-t border-slate-200">
        <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider block mb-2">
          Tap Quick Question Triggers:
        </span>
        <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
          {QUICK_QUESTIONS.map((question) => (
            <button
              key={question}
              id={`quick-q-${question.toLowerCase().replace(/[^a-z]/g, '-')}`}
              onClick={() => sendMessage(question)}
              className="text-[10px] font-medium bg-white hover:bg-emerald-50 hover:text-emerald-950 px-2.5 py-1.5 rounded-lg border text-slate-600 border-slate-200 tracking-wide transition-all text-left truncate max-w-[280px]"
            >
              {question}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(inputMessage);
        }}
        className="p-4 bg-white border-t-2 border-slate-250 flex gap-3 items-center"
      >
        <input
          id="chat-user-input"
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Type snake details or symptoms here..."
          className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-slate-200 focus:outline-none focus:border-slate-850 text-xs text-slate-800 bg-slate-50 font-semibold"
        />
        <button
          id="chat-send-btn"
          type="submit"
          className="p-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-2xl transition-all shrink-0 active:scale-95 border-2 border-slate-950 shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
