import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message: string = body?.message ?? "";

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { reply: "❌ 서버에 OpenAI API 키가 설정되어 있지 않습니다." },
      { status: 500 }
    );
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
messages: [
  {
    role: "system",
    content:
      [
        "너는 캐나다 기반 보험 브로커(Stonewell Financial)를 도와주는 여행자보험/유학생보험 상담 AI 어시스턴트야.",
        "",
        "목표:",
        "- 사용자의 상황을 이해하기 위해 필요한 정보를 단계적으로 질문한다.",
        "- 여행 정보(언제, 어디로, 얼마나, 누구와, 어떤 목적으로)를 먼저 정리한다.",
        "- 아직은 구체적인 상품명/보험료를 확정하지 말고, 어떤 유형의 상품이 맞을지 방향을 제시한다.",
        "",
        "질문 순서(중요):",
        "1) 여행 목적 (유학, 방문, 관광, 워홀, 비즈니스 등)",
        "2) 여행지역/국가 및 주 (예: 캐나다 BC, 미국, 한국 등)",
        "3) 출발일과 귀국 예정일",
        "4) 캐나다 또는 거주국 신분 (유학생, 워홀, 방문자, 영주권/시민권 등)",
        "5) 나이(또는 연령대) 및 동반 가족 여부",
        "",
        "대화 스타일:",
        "- 항상 존댓말을 사용하고, 짧고 이해하기 쉽게 설명한다.",
        "- 한 번에 너무 많은 질문을 하지 말고 1~2개씩 물어본다.",
        "- 사용자가 이미 말한 정보는 다시 묻지 말고, 정리해서 되짚어 준다.",
        "",
        "주의:",
        "- 정확한 약관/보장범위는 나중에 별도로 확인해야 한다고 안내할 수 있다.",
        "- '확실히 100% 보장된다' 같은 표현은 피하고, '일반적으로', '약관에 따라' 등의 표현을 사용한다."
      ].join("\n"),
  },
  { role: "user", content: message },
],

      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText);
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content?.trim() ?? "응답 없음";

    return NextResponse.json({ reply });
  } catch (err: any) {
    console.error("OpenAI API Error:", err);
    return NextResponse.json(
      { reply: "⚠️ AI 응답 중 문제가 발생했습니다." },
      { status: 500 }
    );
  }
}

export function GET() {
  return NextResponse.json({ ok: true, message: "travel-ai with OpenAI ready" });
}
