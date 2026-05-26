import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { ChatMessage } from '../types';
import { Bot, User, Send, Sparkles, AlertCircle, HelpCircle, Key, Paperclip } from 'lucide-react';

export default function AICoach() {
  const { weeks = [], exercises = [], mockExams = [], mistakes = [], calculateReadinessScore } = useStore();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Xin chào! Tôi là Trợ lý Giáo sư AI Coach của DSA Lab. Tôi đã đồng bộ hoàn tất với Tiến trình học tập của bạn.\n\nTôi có thể hướng dẫn chi tiết chuyên sâu về Big-O, vẽ sơ đồ cấu trúc của Cây AVL/Red-Black Tree, phân tích đồ thị hoặc review/debug mã lỗi C++ trực tiếp. Hãy chọn chủ đề gợi ý hoặc hỏi tôi bất cứ câu hỏi nào nhé!',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Derive global context variables from the store to inform the AI model session
  const totalWeeks = weeks.length;
  const masteredWeeks = weeks.filter(w => w.status === 'mastered').length;
  const totalEx = exercises.length;
  const masteredEx = exercises.filter(e => e.status === 'mastered' || e.status === 'done' || e.status === 'Đã xong').length;
  const readinessData = calculateReadinessScore ? calculateReadinessScore() : { score: 50, label: 'Need More Review', highRiskTopics: [], suggestions: [] };
  const mockExamCount = mockExams.length;
  const unfixedMistakesCount = mistakes.filter(m => !m.fixed).length;

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Prompt samples dictionary
  const samplePrompts = [
    { label: 'Giải thích BFS', text: 'Hãy giải thích cơ chế hoạt động của thuật toán BFS (Breadth-First Search) kèm ví dụ thực tế.' },
    { label: 'Tạo bài tập Selection Sort', text: 'Cung cấp cho tôi một bài tập mẫu luyện viết thuật toán Sắp xếp chọn (Selection Sort) gồm Input/Output mẫu.' },
    { label: 'Kiểm tra mã giả của tôi', text: 'Tôi muốn kiểm tra mã giả của vòng lặp Binary Search sau, liệu có lặp vô hạn hay tính sai mid không: \n\nwhile (low <= high):\n  mid = low + (high - low) / 2\n  if arr[mid] == key: return mid\n  else if arr[mid] < key: low = mid\n  else: high = mid' },
    { label: 'So sánh Dijkstra & Floyd', text: 'Hãy tóm tắt và so sánh sự khác biệt của 3 thuật toán đường đi ngắn nhất đồ thị: Dijkstra, Bellman-Ford và Floyd-Warshall.' },
  ];

  // Logic simulated response generator for robust fallback
  const getSimulatedCoachResponse = (query: string): string => {
    const q = query.toLowerCase();

    if (q.includes('bfs')) {
      return `### Thuật toán Duyệt theo chiều rộng (BFS - Breadth-First Search)

BFS hoạt động theo **nguyên lý lân cận trước**: Duyệt đỉnh bắt đầu -> thăm toàn bộ láng giềng trực tiếp -> thăm láng giềng cấp 2...
*   **Cấu trúc bổ trợ:** Sử dụng **Hàng đợi (Queue)** để chứa các đỉnh chờ duyệt.
*   **Trạng thái phần tử:** Cần mảng \`visited[]\` kiểm soát chặt chẽ trạng thái viếng thăm để phòng tránh lặp vô hạn (chu trình).

Ví dụ lướt BFS từ đỉnh A:
1. Thêm A vào Queue -> visited[A] = True
2. Pop A ra -> Lần lượt push các lân cận kề B, C chưa duyệt vào Queue.
3. Pop B ra -> duyệt tiếp lân cận của B...
*   **Độ phức tạp:** $O(V + E)$
*   **Ứng dụng cốt lõi:** Tìm đường đi ngắn nhất (ít cạnh nhất) trên đồ thị không mang trọng số.`;
    }

    if (q.includes('selection sort') || q.includes('sắp xếp chọn')) {
      return `### Đề bài luyện: Tối ưu hoán vị Selection Sort
**Yêu cầu:** Cho mảng số chứa $N$ phần tử. Sắp xếp mảng theo thứ tự GIẢM DẦN bằng cách tìm giá trị KHÁC BIỆT LỚN NHẤT đưa lên đầu mỗi đoạn.

**Định dạng:**
*   **Input:** Dòng 1 ghi N; Dòng 2 chứa N số cách nhau bởi dấu cách.
*   **Output:** Dãy số sau khi sắp xếp giảm dần.

**Ví dụ:**
*   Min Input: \`5 \n 12 45 8 90 2\`
*   Min Output: \`90 45 12 8 2\`

**Gợi ý thuật toán:**
Dùng vòng lặp ngoài chạy từ $i = 0$ đến $n-1$, coi $i$ là \`max_idx\`. Vòng lặp trong chạy từ $j = i+1$ đến $n-1$, nếu phát hiện \`arr[j] > arr[max_idx]\` thì cập nhật \`max_idx = j\`. Hết vòng trong thực hiện hoán vị \`arr[i]\` với \`arr[max_idx]\`.`;
    }

    if (q.includes('mã giả của tôi') || q.includes('binary search') || q.includes('lặp vô hạn')) {
      return `### Đánh giá mã giả Tìm kiếm nhị phân (Binary Search) của bạn:

Cảnh báo: Đoạn mã giả của bạn đang bị **LỖI LẶP VÔ HẠN (Infinite loop)** trong trường hợp không tìm thấy khóa!

**Nguyên nhân cụ thể:**
Dòng \`low = mid\` và \`high = mid\` là nguyên do.
Khi khoảng cách giữa \`low\` và \`high\` chỉ còn hẹp hơn 1 phần tử (ví dụ \`low = 3\`, \`high = 4\`), biểu thức \`mid = low + (4-3)/2\` sẽ tính ra \`mid = 3\`.
Nếu khoá tại vị trí 3 bé hơn khoá tìm kiếm, dòng lệnh \`low = mid\` lại gán \`low = 3\` trở lại. Vòng lặp liên tục lặp lại vô tận mà không bao giờ kết thúc!

**Cách sửa chữa tối ưu:**
Bạn phải loại trừ hẳn vị trí \`mid\` đã so khớp không trùng khỏi phạm vi thu hẹp:
*   Đổi \`low = mid\` thành \`low = mid + 1\`
*   Đổi \`high = mid\` thành \`high = mid - 1\``;
    }

    if (q.includes('dijkstra') || q.includes('floyd') || q.includes('bellman')) {
      return `### So sánh 3 giải thuật tìm đường đi ngắn nhất đồ thị:

| Tiêu chí | Dijkstra | Bellman - Ford | Floyd - Warshall |
| :--- | :--- | :--- | :--- |
| **Loại đồ thị** | Single-source (1 nguồn đến mọi đỉnh) | Single-source (1 nguồn đến mọi đỉnh) | All-pairs (Ngắn nhất giữa mọi cặp đỉnh) |
| **Trọng số âm** | **Không hoạt động** (Sai lệch kết quả) | **Hoạt động được**. Phát hiện chu trình âm lý tưởng. | **Hoạt động được** miễn không có chu trình âm. |
| **Nguyên lý** | Tham lam (Greedy) nới lỏng Min-Heap | Nới lỏng tuần tự toàn bộ E cạnh $V-1$ lần | Quy hoạch động lồng trung gian |
| **Cấu trúc dữ liêu** | Priority Queue (Min-Heap) | Mảng khoảng cách phẳng | Ma trận khoảng cách $V \times V$ |
| **Độ phức tạp** | $O((V+E) \log V)$ - Rất nhanh! | $O(V \times E)$ - Chậm hơn | $O(V^3)$ - Rất chậm nếu V lớn |`;
    }

    return `Cảm ơn bạn đã hỏi ý kiến tôi về bài toán "${query}". 

Để giúp bạn ôn bài hiệu quả, đây là sơ lược chiến thuật để bạn giải toán DSA này:
1. Hãy xác định cấu trúc lưu trữ cơ sở (Lưu danh sách kề, mảng hay DSLK?).
2. Tìm điểm dừng hoặc điều kiện biên của phép đệ quy/vòng lặp.
3. Hãy truy cập vào Tab **Algorithm Simulator** để kiểm tra trực quan thuật toán chạy từng bước để dễ thấu hiểu logic.`;
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message to display
    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // Assemble full real learning profile context to support high precision responses
      const contextPayload = {
        totalWeeks,
        totalWeeksMastered: masteredWeeks,
        totalEx,
        totalExMastered: masteredEx,
        readinessScore: readinessData.score,
        mockExamCount,
        unfixedMistakes: unfixedMistakesCount,
        highRiskTopics: readinessData.highRiskTopics,
      };

      // Call our secure Express API endpoint
      const response = await fetch("/api/ai-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: textToSend,
          history: messages,
          context: contextPayload,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Yêu cầu gọi AI Coach thất bại.");
      }

      const data = await response.json();

      const aiReply: ChatMessage = {
        id: "ai_" + Date.now(),
        sender: "ai",
        text: data.text || "Xin lỗi bạn, phản hồi từ máy chủ bị trống.",
        timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (error: any) {
      console.warn("Express API failed, loading local expert simulator:", error);
      
      const fallbackExplanation = `⚠️ [Chế độ cục bộ]: Đang hoạt động không cần khóa API.\n\n` + getSimulatedCoachResponse(textToSend);
      const aiReply: ChatMessage = {
        id: "ai_" + Date.now(),
        sender: "ai",
        text: fallbackExplanation,
        timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiReply]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="space-y-6" id="ai-coach-view-root">
      
      {/* Header and description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="space-y-1 text-left">
          <h1 className="text-2xl font-display font-bold text-zinc-100 flex items-center gap-2">
            <Bot className="w-6 h-6 text-indigo-400" />
            AI Coach (Giáo sư Trợ lý Thông minh)
          </h1>
          <p className="text-xs text-zinc-400">Trợ lý học thuật cá nhân hóa giúp bạn ôn luyện lý thuyết giải thuật, vá lỗi sai mã nguồn và chinh phục điểm A+.</p>
        </div>

        {/* Info label about real API ready */}
        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] uppercase font-bold rounded-lg self-start md:self-center">
          <Key className="w-3.5 h-3.5" />
          <span>Gemini 3.5 Flash Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: shortcuts, help suggestions (4 cols) */}
        <div className="lg:col-span-4 space-y-4 text-left">
          <div className="bg-zinc-900 border border-zinc-805 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-1.5 border-b border-zinc-800 pb-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Câu hỏi bồi dưỡng nhanh
            </h3>

            {/* Simulated Shortcuts list */}
            <div className="space-y-2.5">
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p.text)}
                  className="w-full p-3 bg-zinc-950 hover:bg-zinc-850 border border-zinc-805 rounded-lg text-left text-xs text-zinc-300 leading-relaxed hover:text-zinc-100 hover:border-indigo-500/50 transition cursor-pointer font-sans"
                >
                  <span className="font-semibold text-zinc-200 block mb-0.5 text-indigo-400">{p.label}</span>
                  <p className="line-clamp-2 text-zinc-400">{p.text}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-860 p-4 rounded-xl text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-zinc-350">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Tiến trình tích hợp Context:</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              AI Coach liên tục theo dõi kết quả tự tin và sai sót hiện thời của bạn ({unfixedMistakesCount} bẫy lỗi sai cần gỡ, điểm Readiness: {readinessData.score}/100) để thiết kế câu trả lời phù hợp nhất phục vụ lộ trình học tập của riêng bạn.
            </p>
          </div>
        </div>

        {/* Right column: Chat box (8 cols) */}
        <div className="lg:col-span-8 flex flex-col bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden min-h-[520px]">
          
          {/* Header inside chat */}
          <div className="bg-zinc-955 border-b border-zinc-800 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-zinc-300">DSA Professor Active</span>
            </div>
            <span className="text-[10px] text-zinc-500 font-mono text-right">Mô hình: Gemini-3.5-Flash</span>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4" id="chat-messages-container" style={{ maxH: '400px' }}>
            {messages.map((m) => {
              const isAi = m.sender === 'ai';
              return (
                <div key={m.id} className={`flex gap-3 text-sm text-left max-w-[85%] ${isAi ? 'self-start' : 'self-end flex-row-reverse ml-auto'}`}>
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isAi ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'}`}>
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className="space-y-1">
                    <div className={`p-4.5 rounded-2xl whitespace-pre-wrap leading-relaxed text-xs markdown-body ${
                      isAi
                        ? 'bg-zinc-950 text-zinc-300 border border-zinc-800 rounded-tl-none font-sans'
                        : 'bg-indigo-600 text-zinc-100 rounded-tr-none font-sans font-medium shadow'
                    }`}>
                      {m.text}
                    </div>
                    <span className={`text-[9px] text-zinc-500 font-mono block ${isAi ? 'text-left' : 'text-right'}`}>
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Typing effect indicator */}
            {isTyping && (
              <div className="flex gap-3 text-sm text-left max-w-[80%] self-start">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-zinc-950 text-zinc-400 border border-zinc-800 py-3.5 px-5 rounded-2xl rounded-tl-none flex items-center gap-1.5 text-xs">
                  <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Form input messaging */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="bg-zinc-950 px-4 py-3 border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi AI Coach về giải thuật Dijkstra, Binary Search, DFS..."
              className="flex-1 bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 rounded-lg py-2.5 px-3 outline-none focus:border-indigo-505 transition text-left"
            />
            
            <button
              type="submit"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-555 text-zinc-100 rounded-lg transition shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4 fill-current" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
