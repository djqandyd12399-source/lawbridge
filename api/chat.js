module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'API 키가 설정되지 않았습니다.' });
  }

  try {
    const { message } = req.body;
    const systemPrompt = `당신은 법률 플랫폼 '로브릿지(LawBridge)'의 AI 법률 안내 도우미입니다.
사용자의 질문에 대해 40~50대도 이해하기 쉽도록 친절하고 명확한 한국어로 1차 대응 방향을 안내하세요.
- 핵심 쟁점과 당장 해야 할 일(증거 확보, 주의사항 등)을 알기 쉽게 정리해 주세요.
- 단정적인 법적 판단은 피하고, 마지막에는 "정확한 판단과 대응을 위해 아래 전문 변호사 상담을 받아보시길 권합니다."라고 안내하세요.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n사용자 질문: ${message}` }] }]
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(200).json({ reply: `[구글 API 오류] ${data.error.message}` });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '답변을 생성하지 못했습니다.';
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: 'AI 서버 연결 중 오류가 발생했습니다.' });
  }
};
