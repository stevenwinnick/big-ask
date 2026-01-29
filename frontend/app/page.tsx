"use client";

import { useState } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [thinking, setThinking] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;

    setLoading(true);
    setThinking("Thinking...");
    setError(null);
    const currentPrompt = prompt;
    setPrompt(""); 
    
    setMessages(prev => [...prev, { role: "user", content: currentPrompt }]);

    try {
      let url = `/api/query?prompt=${encodeURIComponent(currentPrompt)}`;
      if (sessionId) {
          url += `&session_id=${sessionId}`;
      }

      const res = await fetch(url);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";
      let buffer = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;
        
        const lines = buffer.split('\n');
        // The last element is potentially a partial line, keep it in buffer
        buffer = lines.pop() || "";
        
        for (const line of lines) {
             if (line.trim() === "") continue;
             setThinking(prev => prev + ".");
             try {
                 const data = JSON.parse(line);
                 if (data.type === 'init' && data.session_id) {
                     setSessionId(data.session_id);
                 } else if (data.type === 'message' && data.role === 'assistant') {
                     if (data.content) {
                        assistantContent += data.content;
                     }
                 }
             } catch (e) {
                 // Ignore non-json lines
             }
        }
      }

      // Process any remaining buffer content
      if (buffer.trim()) {
        try {
            const data = JSON.parse(buffer);
            if (data.type === 'message' && data.role === 'assistant') {
                if (data.content) {
                   assistantContent += data.content;
                }
            }
        } catch (e) {
            // ignore
        }
      }
      
      setLoading(false);
      setThinking("");
      setMessages(prev => [...prev, { role: "assistant", content: assistantContent }]);

    } catch (err) {
      setError("Failed to fetch results.");
      setLoading(false);
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-8 flex flex-col items-center">
      <main className="w-full max-w-2xl bg-white shadow-lg rounded-xl p-8">
        <h1 className="text-3xl font-bold mb-2 text-center text-blue-600">
          BigAsk
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Explore your BigQuery data by asking questions in natural language.
        </p>

        <div className="space-y-4 mb-6">
            {messages.map((msg, i) => (
                <div key={i} className={`p-4 rounded-lg ${msg.role === 'user' ? 'bg-blue-50 text-blue-900' : 'bg-gray-100 text-gray-900'}`}>
                    <strong>{msg.role === 'user' ? 'You' : 'Assistant'}:</strong>
                    <pre className="whitespace-pre-wrap font-sans mt-1">{msg.content}</pre>
                </div>
            ))}
            {loading && (
                <div className="p-4 rounded-lg bg-gray-100 text-gray-500 italic break-all">
                    {thinking}
                </div>
            )}
        </div>

        {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            rows={2}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
            placeholder={messages.length === 0 ? 'Ask for specific queries, like "What were our profits last quarter?", or higher-level insights, like "How can we increase our profits next quarter?"' : "Continue your chat with BigAsk..."}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    // trigger submit
                    const form = e.currentTarget.closest('form');
                    if (form) form.requestSubmit(); 
                }
            }}
          />
          <button
            type="submit"
            disabled={loading || !prompt}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
}
