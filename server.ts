import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route FIRST: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Route: AI Coach Chat Integration
  app.post("/api/ai-coach", async (req, res) => {
    try {
      const { prompt, history, context } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Nội dung câu hỏi không được để trống." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "Hiện tại hệ thống chưa phát hiện được GEMINI_API_KEY trên máy chủ. Bạn vui lòng thêm khóa API trong mục Settings > Secrets để bắt đầu tương tác với AI.",
        });
      }

      // Initialize `@google/genai` client correctly using named parameters as per strict guidelines
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Assemble a rich comprehensive prompt containing conversational history and learning context to support specialized replies
      let systemContext = "";
      if (context) {
        systemContext += `\n[Context cá nhân học viên]:\n` +
          `- Tiến trình: ${context.totalWeeksMastered || 0}/${context.totalWeeks || 15} tuần và ${context.totalExMastered || 0}/${context.totalEx || 51} bài tập đã hoàn thành xuất sắc.\n` +
          `- Điểm số Readiness hiện tại: ${context.readinessScore || 0}/100.\n` +
          `- Số lượng đề ôn đã thi thử: ${context.mockExamCount || 0}.\n` +
          `- Số lỗi sai chưa sửa đổi: ${context.unfixedMistakes || 0}.\n`;
        if (context.highRiskTopics && context.highRiskTopics.length > 0) {
          systemContext += `- Các chủ đề có rủi ro lỗi sai cao cần bồi dưỡng: ${context.highRiskTopics.join(", ")}.\n`;
        }
        if (context.activeTopic) {
          systemContext += `- Đang tập trung nghiên cứu chuyên sâu về: ${context.activeTopic}.\n`;
        }
        if (context.activeCodeDraft) {
          systemContext += `- Đoạn mã nguồn học sinh đang tập viết trên biên dịch:\n\`\`\`cpp\n${context.activeCodeDraft}\n\`\`\`\n`;
        }
        systemContext += `--------------------\n`;
      }

      let formattedPrompt = systemContext;
      if (history && history.length > 0) {
        formattedPrompt += "Lịch sử cuộc hội thoại trước đó để tham khảo thông tin:\n";
        // To save tokens and maintain extreme clarity, let the last 6 messages flow
        const recentHistory = history.slice(-6);
        recentHistory.forEach((msg: any) => {
          const roleLabel = msg.sender === "ai" ? "Trợ lý AI" : "Học viên";
          formattedPrompt += `${roleLabel}: ${msg.text}\n`;
        });
        formattedPrompt += "\n--------------------\n";
      }

      formattedPrompt += `Câu hỏi/Yêu cầu hiện tại của Học viên: ${prompt}`;

      // Call generateContent with standard model 'gemini-3.5-flash'
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedPrompt,
        config: {
          systemInstruction: 
            "Bạn là Giáo sư kiêm Huấn luyện viên trưởng AI Coach xuất sắc của nền tảng học thuật DSA Lab.\n" +
            "Mục tiêu cốt lõi của bạn là giảng dạy, hỗ trợ và dẫn dắt học viên khắc phục mọi sai lầm để đạt chiếc điểm A+ danh giá đối với bộ môn Cấu trúc dữ liệu và Giải thuật (DSA) bằng Tiếng Việt.\n\n" +
            "Các quy tắc ứng xử của bạn:\n" +
            "1. Sử dụng Tiếng Việt học thuật chuẩn mực, giải thích khúc chiết, trực quan và truyền động lực dồi dào.\n" +
            "2. Sử dụng cấu trúc Markdown phong phú: bôi đậm các thuật ngữ then chốt, viết danh sách rành mạch, hiển thị các khối mã (C++ hay mã giả) được định dạng màu cú pháp chính xác.\n" +
            "3. Khi phân tích code hoặc thuật toán, luôn đính kèm đánh giá Độ phức tạp thời gian Big-O (Best, Average, Worst Case) và Độ phức tạp không gian (Space Complexity).\n" +
            "4. Thường xuyên vẽ sơ đồ luồng dữ liệu minh họa bằng ký tự ASCII đơn giản để mô tả thao tác trên cây nhị phân, danh sách liên kết, hàng đợi, hay đồ thị.\n" +
            "5. Đưa ra các gợi ý từng bước (hints), tránh giải bài hộ ngay lập tức để rèn luyện tư duy thực tế của học viên.",
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini AI API Server Error:", error);
      res.status(500).json({
        error: error?.message || "Máy chủ gặp sự cố trong quá trình giao tiếp với bộ não thông minh Gemini.",
      });
    }
  });

  // Serve static assets in production; Mount Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully running in port ${PORT}`);
  });
}

startServer();
