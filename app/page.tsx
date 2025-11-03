"use client";

import { useState, FormEvent } from "react";

type Message = {
  id: number;
  sender: "user" | "bot";
  text: string;
};

type Lead = {
  name: string;
  email: string;
  note: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "bot",
      text:
        "안녕하세요 🙂\n" +
        "여기에서는 캐나다/해외 여행자보험, 유학생 보험 등에 대해 질문을 나누고,\n" +
        "나중에는 바로 가입까지 연결하는 AI 상담창이 될 예정입니다.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [lead, setLead] = useState<Lead>({
    name: "",
    email: "",
    note: "",
  });
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  // 채팅 전송
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        sender: "user",
        text: trimmed,
      },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/travel-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmed }),
      });

      if (!res.ok) {
        throw new Error("API error");
      }

      const data: { reply?: string } = await res.json();
      const replyText =
        data.reply ??
        "서버에서 예상치 못한 응답을 받았습니다. 잠시 후 다시 시도해 주세요.";

      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          sender: "bot",
          text: replyText,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          sender: "bot",
          text:
            "서버와 통신 중 오류가 발생했습니다.\n" +
            "인터넷 연결을 확인하시고, 잠시 후 다시 시도해 주세요.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 리드 폼 전송 (지금은 화면 안에서만 저장)
  const handleLeadSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lead.name.trim() || !lead.email.trim()) return;

    setLeadSubmitted(true);

    // 나중에는 여기서 백엔드 API 호출해서 DB/이메일로 보낼 예정
    console.log("Lead submitted:", lead);
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-5xl w-full grid gap-8 md:grid-cols-[1.2fr,1fr]">
        {/* 왼쪽: 소개 + 리드 폼 */}
        <section className="space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
            Stonewell Travel AI{" "}
            <span className="text-sm md:text-base text-slate-500">
              {" "}
              (Prototype)
            </span>
          </h1>
          <p className="text-slate-700 leading-relaxed">
            지금은 Phase 1 단계로,
            <br />
            &quot;여행자보험 AI 상담&quot;을 위한 기본 채팅 UI + 간단한
            백엔드(API) 연결, 그리고 리드 정보(이름/이메일) 받기를
            테스트하는 중입니다.
          </p>

          <div className="bg-white rounded-2xl shadow-sm p-4 space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              이번 단계에서 하는 것
            </h2>
            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
              <li>/api/travel-ai 로 AI 답변 받기</li>
              <li>아래 폼에서 이름 / 이메일 / 문의 내용 적기</li>
              <li>지금은 화면 안에서만 저장 (다음 단계에 백엔드 저장)</li>
            </ul>
          </div>

          {/* 리드 입력 폼 */}
          <div className="bg-white rounded-2xl shadow-md p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              상담 마무리 후 연락받고 싶으시면
            </h3>
            {leadSubmitted ? (
              <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2">
                감사합니다, {lead.name} 님 😊
                <br />
                입력해 주신 이메일 <b>{lead.email}</b> 기준으로
                후속 연락을 드린다는 가정으로 설계할 예정입니다.
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-2 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      이름
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-lg border px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
                      value={lead.name}
                      onChange={(e) =>
                        setLead((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="예: 홍길동"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      이메일
                    </label>
                    <input
                      type="email"
                      className="w-full rounded-lg border px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
                      value={lead.email}
                      onChange={(e) =>
                        setLead((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="example@mail.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    간단한 메모 (선택)
                  </label>
                  <textarea
                    className="w-full rounded-lg border px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-emerald-300 min-h-[60px]"
                    value={lead.note}
                    onChange={(e) =>
                      setLead((prev) => ({ ...prev, note: e.target.value }))
                    }
                    placeholder="예: BC 유학생 보험, 동반 가족 1명 포함해서 문의 드립니다."
                  />
                </div>
                <button
                  type="submit"
                  className="mt-1 inline-flex items-center px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs hover:bg-emerald-600 transition"
                >
                  연락처 남기기
                </button>
              </form>
            )}
          </div>

          <p className="text-xs text-slate-500">
            (다음 단계에서는 이 리드 정보를 실제 백엔드 API로 보내서 저장하거나
            이메일로 전달하는 기능을 붙일 수 있어요.)
          </p>
        </section>

        {/* 오른쪽: 챗봇 박스 */}
        <section className="bg-white rounded-2xl shadow-md p-4 flex flex-col h-[420px]">
          <header className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Stonewell Travel AI
              </p>
              <p className="text-xs text-emerald-600">
                ● Online · Prototype {loading ? "(답변 생성 중…)" : ""}
              </p>
            </div>
          </header>

          {/* 대화 내용 영역 */}
          <div className="flex-1 overflow-y-auto space-y-3 text-sm text-slate-800 mb-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={[
                  "rounded-xl px-3 py-2 max-w-[85%] whitespace-pre-line",
                  msg.sender === "bot"
                    ? "bg-slate-100 text-left"
                    : "bg-emerald-50 border border-emerald-100 ml-auto text-right",
                ].join(" ")}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* 입력창 */}
          <form onSubmit={handleSubmit} className="border-t pt-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                className="flex-1 rounded-full border bg-white text-xs px-3 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-emerald-300"
                placeholder={
                  loading
                    ? "서버가 응답 중입니다..."
                    : "여기에 질문을 입력해 보세요. (예: 11월 18일 BC 유학생 보험)"
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="text-xs px-3 py-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-slate-300 transition"
              >
                보내기
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
