/**
 * Netlify serverless function: /api/score
 *
 * Accepts a POST with JSON body:
 * {
 *   task1: { type: string, prompt: string, response: string },
 *   task2: { type: string, prompt: string, response: string }
 * }
 *
 * Calls OpenRouter (Claude Haiku 3.5) and returns IELTS band scores + comments
 * for all four criteria across both tasks.
 *
 * Requires environment variable: OPENROUTER_API_KEY
 */

exports.handler = async function (event) {
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: corsHeaders(),
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return respond(405, { error: 'Method not allowed' });
  }

  // Parse body
  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return respond(400, { error: 'Invalid JSON body' });
  }

  const { task1, task2 } = body;
  if (!task1 || !task2) {
    return respond(400, { error: 'Missing task1 or task2 in request body' });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return respond(500, { error: 'API key not configured on server' });
  }

  // Build the prompt
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt(task1, task2);

  // Call OpenRouter
  let aiResponse;
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://ielts-exam-simulator.netlify.app',
        'X-Title': 'IELTS Exam Simulator',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-haiku-3-5',
        max_tokens: 1200,
        temperature: 0.3,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('OpenRouter error:', res.status, errText);
      return respond(502, { error: 'AI service error', detail: res.status });
    }

    const data = await res.json();
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return respond(502, { error: 'Empty response from AI service' });
    }

    // Extract JSON from the response (strip any accidental markdown fences)
    const jsonStr = rawContent.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/,'').trim();
    aiResponse = JSON.parse(jsonStr);
  } catch (e) {
    console.error('Score function error:', e);
    return respond(502, { error: 'Failed to parse AI response', detail: e.message });
  }

  return respond(200, aiResponse);
};

/* ── PROMPT BUILDERS ── */

function buildSystemPrompt() {
  return `You are an experienced IELTS Academic Writing examiner. Your task is to provide accurate, constructive band score estimates and brief feedback comments for candidate writing scripts.

SCORING RULES:
- Use the official IELTS band scale: 0, 1, 2, 3, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9
- Score each criterion independently on its own merits
- For Task 1, the four criteria are: Task Achievement, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy
- For Task 2, the four criteria are: Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy
- The overall band for each task is the mean of the four criterion scores, rounded to the nearest 0.5

COMMENT RULES:
- Write each criterion comment in 2–3 sentences maximum
- Use clear, direct examiner language suitable for the candidate to read
- Be specific: reference what the candidate actually did (e.g. "You used a range of cohesive devices…")
- Be constructive: identify one key area for improvement per criterion
- The overall comment should be 2–3 sentences summarising strengths and the single most important area to work on

OUTPUT FORMAT:
Return ONLY a valid JSON object with this exact structure. No markdown, no prose outside the JSON.

{
  "fb1-ta-band": "6",
  "fb1-ta-comment": "...",
  "fb1-cc-band": "6.5",
  "fb1-cc-comment": "...",
  "fb1-lr-band": "6",
  "fb1-lr-comment": "...",
  "fb1-gr-band": "5.5",
  "fb1-gr-comment": "...",
  "fb1-overall": "6",
  "fb1-overall-comment": "...",
  "fb2-ta-band": "6",
  "fb2-ta-comment": "...",
  "fb2-cc-band": "6",
  "fb2-cc-comment": "...",
  "fb2-lr-band": "6",
  "fb2-lr-comment": "...",
  "fb2-gr-band": "6",
  "fb2-gr-comment": "...",
  "fb2-overall": "6",
  "fb2-overall-comment": "..."
}

All band values must be numbers expressed as strings (e.g. "6", "6.5"). Do not add any text before or after the JSON object.`;
}

function buildUserPrompt(task1, task2) {
  const t1Response = task1.response.trim() || '[No response written]';
  const t2Response = task2.response.trim() || '[No response written]';

  return `Please score the following IELTS Academic Writing responses.

--- TASK 1 ---
Task type: ${task1.type || 'Chart / Graph'}
Question prompt:
${task1.prompt}

Candidate response:
${t1Response}

--- TASK 2 ---
Task type: ${task2.type || 'Essay'}
Question prompt:
${task2.prompt}

Candidate response:
${t2Response}

Score both tasks using the criteria and format specified in your instructions. Return only the JSON object.`;
}

/* ── HELPERS ── */

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function respond(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(),
    },
    body: JSON.stringify(body),
  };
}
