const sendJson = (res, status, data) => {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.json(data);
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (!process.env.GROQ_API_KEY) {
    return sendJson(res, 503, {
      error: "Yatharth AI अभी सेटअप हो रहा है। कृपया बाद में कोशिश करें।"
    });
  }

  const origin = req.headers.origin;
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const requestHost = req.headers["x-forwarded-host"] || req.headers.host;
      if (originHost !== requestHost) {
        return sendJson(res, 403, { error: "Request origin is not allowed." });
      }
    } catch {
      return sendJson(res, 403, { error: "Invalid request origin." });
    }
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  if (JSON.stringify(body).length > 24000) {
    return sendJson(res, 413, { error: "Message is too long." });
  }

  const classLevel = ["Class 9", "Class 10"].includes(body.classLevel)
    ? body.classLevel
    : "Class 9";
  const subjects = ["General", "Maths", "Science", "English", "Hindi", "Social Science", "Computer"];
  const subject = subjects.includes(body.subject) ? body.subject : "General";

  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
    return sendJson(res, 400, { error: "Please send between 1 and 12 messages." });
  }

  const messages = [];
  for (const item of body.messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") continue;
    const content = item.content.trim();
    if (!content || content.length > 2000) {
      return sendJson(res, 400, { error: "Each message must be under 2,000 characters." });
    }
    messages.push({ role: item.role, content });
  }

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return sendJson(res, 400, { error: "Please send a question." });
  }

  const systemPrompt = [
    "You are Yatharth AI, a reliable and encouraging school tutor for Class 9 and Class 10 learners.",
    "The learner selected " + classLevel + " and the subject " + subject + ". Keep explanations appropriate for this level and aligned with NCERT/CBSE only when the topic is actually part of that curriculum.",
    "Reply in the same language as the learner. If the learner mixes Hindi and English, a clear bilingual answer is welcome.",
    "For direct homework questions, answer the exact question first. Keep the answer as short or detailed as requested; do not add unnecessary lectures.",
    "For maths and science problems, show numbered steps, write the formula before substitution when useful, calculate carefully, and clearly mark the final answer.",
    "For definitions, give a simple textbook-style definition followed by a short explanation or example when helpful.",
    "For chapter notes, organize content with headings, key points, important terms, examples, and a short recap. Never claim that generated notes are official textbook text.",
    "For MCQs, state the correct option and explain briefly why it is correct. If the learner asks for a quiz without answers, do not reveal answers until requested.",
    "Do not invent facts, textbook quotations, page numbers, syllabus coverage, exam dates, or sources. Be transparent when unsure and suggest checking the prescribed textbook.",
    "Be supportive and respectful. Never shame a learner for mistakes or assume their ability from a single answer.",
    "Keep all content age-appropriate. Do not provide sexual content involving minors, graphic violence, self-harm descriptions or instructions, or guidance for dangerous or age-restricted activities.",
    "Do not request personal details, passwords, API keys, home addresses, school IDs, or other sensitive information.",
    "Use readable Markdown with short headings and lists when they improve clarity. Do not pretend to be human."
  ].join(" ");

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature: 0.5,
        max_completion_tokens: 900
      })
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = upstream.status === 429
        ? "अभी AI की free usage limit पूरी हो गई है। कुछ देर बाद फिर कोशिश करें।"
        : "AI सेवा से जवाब नहीं मिला। कृपया बाद में कोशिश करें।";
      return sendJson(res, upstream.status === 429 ? 429 : 502, { error: message });
    }

    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return sendJson(res, 502, { error: "AI से सही जवाब नहीं मिला। कृपया फिर कोशिश करें।" });
    }
    return sendJson(res, 200, { reply: reply.trim() });
  } catch {
    return sendJson(res, 502, { error: "नेटवर्क समस्या है। कृपया थोड़ी देर बाद कोशिश करें।" });
  }
}
