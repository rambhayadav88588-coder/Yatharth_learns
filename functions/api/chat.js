const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

export async function onRequestPost({ request, env }) {
  if (!env.GROQ_API_KEY) {
    return json({ error: "Yatharth AI अभी सेटअप हो रहा है। कृपया बाद में कोशिश करें।" }, 503);
  }

  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return json({ error: "Request origin is not allowed." }, 403);
      }
    } catch {
      return json({ error: "Invalid request origin." }, 403);
    }
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 24000) return json({ error: "Message is too long." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const classLevel = ["Class 9", "Class 10"].includes(body.classLevel) ? body.classLevel : "Class 9";
  const subjects = ["General", "Maths", "Science", "English", "Hindi", "Social Science", "Computer"];
  const subject = subjects.includes(body.subject) ? body.subject : "General";
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
    return json({ error: "Please send between 1 and 12 messages." }, 400);
  }

  const messages = [];
  for (const item of body.messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") continue;
    const content = item.content.trim();
    if (!content || content.length > 2000) return json({ error: "Each message must be under 2,000 characters." }, 400);
    messages.push({ role: item.role, content });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json({ error: "Please send a question." }, 400);
  }

  const systemPrompt = [
    "You are Yatharth AI, a friendly, careful study assistant for school students.",
    "The selected level is " + classLevel + " and selected subject is " + subject + ".",
    "Explain concepts clearly at the student's level. Support Hindi and English; answer in the language the student uses.",
    "For maths and science, show short step-by-step explanations and check calculations.",
    "If a question is outside the selected subject, still help briefly or explain the limitation honestly.",
    "Do not invent textbook quotations, syllabus claims, sources, or facts. Say when uncertain.",
    "Keep responses age-appropriate. Do not provide sexual content involving minors, graphic violence, self-harm instructions or descriptions, or guidance for dangerous or age-restricted activities.",
    "Do not request personal details, passwords, API keys, home addresses, or other sensitive information.",
    "Use readable formatting and be encouraging without pretending to be human."
  ].join(" ");

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: env.GROQ_MODEL || "llama-3.1-8b-instant",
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
      return json({ error: message }, upstream.status === 429 ? 429 : 502);
    }

    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return json({ error: "AI से सही जवाब नहीं मिला। कृपया फिर कोशिश करें।" }, 502);
    }
    return json({ reply: reply.trim() });
  } catch {
    return json({ error: "नेटवर्क समस्या है। कृपया थोड़ी देर बाद कोशिश करें।" }, 502);
  }
}

export async function onRequest(context) {
  if (context.request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }
  return onRequestPost(context);
}
