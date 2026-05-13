'use client';

import { useState } from 'react';
import { Brain, Send, Sparkles } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { cn } from '@/lib/h2o/utils';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

const suggestedQuestions: { q: string; a: string }[] = [
  {
    q: 'เงินสดจะติดลบเมื่อไหร่?',
    a: 'จากการประเมิน 14 วันข้างหน้า ยอดเงินสดต่ำสุดจะอยู่ที่ ~1.25M บาท ในวันที่ 21 พ.ค. ซึ่งใกล้แนวกันชน หากลูกค้า A ชำระล่าช้าอีก 7 วัน เงินสดอาจติดลบราว -290K การจับบางส่วนบ่อ 4 60% จะปลดล็อกเงินสด 726K และพ้นจุดเสี่ยงทันที',
  },
  {
    q: 'ควรจ่ายเจ้าหนี้รายไหนก่อน?',
    a: 'ลำดับแนะนำ: 1) ค่าไฟฟ้า 180K (critical, ตัดไฟ = เสียทุกบ่อ), 2) เงินเดือนพนักงาน 380K (critical, รักษาทีม), 3) Feed Plus 850K (critical, supplier เลี้ยงกุ้ง), 4) Aqua Chemical 420K (high)',
  },
  {
    q: 'บ่อไหนควรจับวันนี้?',
    a: 'บ่อ 4 — size 58 ตัว/กก., FCR 1.42, survival 82%, จับบางส่วน 60% ปลดเงินสด 726K กำไรจริง 234K และเหลือ upside 210K | บ่อ 7 — ควรจับฉุกเฉิน เพราะ EHP + FCR 1.92 + survival 48%',
  },
  {
    q: 'ต้นทุนรั่วตรงไหน?',
    a: 'บ่อ 7 และ 9 เป็นจุดที่ต้นทุนรั่วชัดเจน: บ่อ 7 FCR 1.92 เกินมาตรฐาน 35%, บ่อ 9 ค่าอาหารปรับขึ้น 12% และ FCR ขยับขึ้น 1.58 รวมต้นทุนส่วนเกิน ~180K/รอบ',
  },
  {
    q: 'ลูกหนี้รายไหนเสี่ยงที่สุด?',
    a: 'ลูกค้า A — ค้าง 1.2M เกินกำหนด 15 วัน, risk score 72, แนะนำติดตามทันทีและขอจ่ายอย่างน้อย 50% ภายในสัปดาห์นี้',
  },
  {
    q: 'ถ้าจับบ่อ 4 แค่ 60% จะเกิดอะไรขึ้น?',
    a: 'จะได้เงินสด 726K (ครอบ Feed Plus 850K ได้ 85%) + กำไรจริง 234K + เหลือกุ้ง 40% มูลค่าทางชีวภาพ 484K + upside 210K • Risk: ต่ำ • Wealth Score คาดเพิ่ม +3 จุด',
  },
];

export function AiCfoCopilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: 'สวัสดีครับ ผม AI CFO Copilot — ผมเชื่อมข้อมูลเงินสด เครดิต และบ่อกุ้งของคุณแบบ realtime ลองถามผมได้เลย',
    },
  ]);
  const [input, setInput] = useState('');

  const askQuestion = (q: string) => {
    const match = suggestedQuestions.find((s) => s.q === q);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'ai', text: match?.a ?? 'กำลังประมวลผล…' },
    ]);
    setInput('');
  };

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Brain className="h-4 w-4 text-violet-600" /> AI CFO Copilot
          </span>
        }
        subtitle="ถามอะไรก็ได้ — ผมตอบจากข้อมูลฟาร์มจริง"
        right={<Badge tone="violet">beta</Badge>}
      />
      <CardBody className="flex flex-1 flex-col gap-3">
        <div className="flex-1 space-y-2 overflow-y-auto rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                'max-w-[90%] rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-sm',
                m.role === 'ai'
                  ? 'bg-white text-slate-700 ring-1 ring-slate-200'
                  : 'ml-auto bg-indigo-600 text-white',
              )}
            >
              {m.text}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3 w-3 text-violet-500" /> คำถามที่ใช้บ่อย
          </div>
          <div className="flex flex-wrap gap-1.5">
            {suggestedQuestions.map((s) => (
              <button
                key={s.q}
                type="button"
                onClick={() => askQuestion(s.q)}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {s.q}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            setMessages((prev) => [
              ...prev,
              { role: 'user', text: input },
              {
                role: 'ai',
                text: 'ขออ้างอิงจากข้อมูลปัจจุบัน — ระบบ AI กำลังประมวลคำถามนี้ (mock response)',
              },
            ]);
            setInput('');
          }}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-500/50"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="พิมพ์คำถาม… เช่น 'บ่อไหนกำลังเผาเงิน?'"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white transition-colors hover:bg-indigo-500"
            aria-label="ส่ง"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </CardBody>
    </Card>
  );
}
