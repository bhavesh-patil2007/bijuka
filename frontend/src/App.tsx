import { useState, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  ShieldCheck,
  AlertTriangle,
  ClipboardCheck,
  FileText,
  PhoneCall,
  Loader2,
} from 'lucide-react';

type Lang = 'en' | 'hi' | 'mr';

interface Citation {
  source_id: string;
  source_title: string;
  publisher: string;
  source_url: string;
  published_date: string;
  last_updated: string;
  passage_text: string;
  is_stale: boolean;
  condition_note?: string | null;
}

interface ChatResponse {
  status: 'ANSWERED' | 'STALE_WARNING' | 'CONFLICT' | 'ABSTAINED' | 'ESCALATED';
  intent: string;
  answer: string;
  citations: Citation[];
  document_checklist: Array<{ name: string; required_if: string; note: string }>;
  next_steps: Array<{ order: number; text: string; where: string }>;
  case_packet_id?: string | null;
  disclaimer: string;
}

interface EligQuestion {
  id: string;
  text: string;
  type: string;
  options: string[];
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const SPEECH_LANG: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };

const LABELS = {
  title: { en: 'Bijuka', hi: 'बिजुका', mr: 'बिजुका' },
  subtitle: {
    en: 'Verified Farmer Advisory & Scheme Copilot',
    hi: 'सत्यापित किसान सलाहकार व योजना सहायक',
    mr: 'सत्यापित शेतकरी सल्लागार आणि योजना सहाय्यक',
  },
  speak: { en: 'Tap to speak', hi: 'बोलने के लिए दबाएं', mr: 'बोलण्यासाठी दाबा' },
  placeholder: {
    en: 'Ask about PM-KISAN, PMFBY, KCC, or weather...',
    hi: 'PM-KISAN, PMFBY, KCC या मौसम के बारे में पूछें...',
    mr: 'PM-KISAN, PMFBY, KCC किंवा हवामानाबद्दल विचारा...',
  },
  checkElig: { en: 'Check my eligibility', hi: 'पात्रता जांचें', mr: 'पात्रता तपासा' },
  docsSteps: { en: 'Documents & next steps', hi: 'दस्तावेज़ व कदम', mr: 'कागदपत्रे व पायऱ्या' },
  talkOfficer: { en: 'Talk to an officer', hi: 'अधिकारी से बात करें', mr: 'अधिकाऱ्याशी बोला' },
};

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ChatResponse | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [eligScheme, setEligScheme] = useState<string | null>(null);
  const [eligQuestions, setEligQuestions] = useState<EligQuestion[]>([]);
  const [eligVerdict, setEligVerdict] = useState<{ verdict: string; label: string; case_packet_id?: string } | null>(null);
  const [docsView, setDocsView] = useState<{ scheme_id: string; documents: Array<{ name: string; note: string }>; steps: Array<{ order: number; text: string; where: string }> } | null>(null);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const sessionId = 'pwa-session-1';

  const sendChat = async (queryText?: string) => {
    const q = (queryText ?? text).trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setEligScheme(null);
    setDocsView(null);
    try {
      const res = await fetch(`${API_BASE}/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: q, language: lang, session_id: sessionId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: ChatResponse = await res.json();
      setResponse(data);
    } catch {
      setError('Cannot reach Bijuka backend API. Verify FastAPI is running on ' + API_BASE);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        stop: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        stop: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setError('Voice input is unavailable on this browser. Please type your question below.');
      return;
    }
    const rec = new SR();
    rec.lang = SPEECH_LANG[lang];
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript || '';
      if (t) {
        setText(t);
        sendChat(t);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setError('Voice recognition failed — please type your question instead.');
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const togglePlay = (answer: string) => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(answer);
    u.lang = SPEECH_LANG[lang];
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const startEligibility = async (scheme: string) => {
    setError(null);
    setDocsView(null);
    setEligVerdict(null);
    const res = await fetch(`${API_BASE}/v1/eligibility/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scheme, language: lang, session_id: sessionId }),
    });
    const data = await res.json();
    setEligScheme(scheme);
    setEligQuestions(data.questions || []);
  };

  const answerElig = async (qid: string, ans: string) => {
    if (!eligScheme) return;
    await fetch(`${API_BASE}/v1/eligibility/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, scheme: eligScheme, question_id: qid, answer: ans }),
    });
  };

  const getEligResult = async () => {
    if (!eligScheme) return;
    const res = await fetch(`${API_BASE}/v1/eligibility/result`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, scheme: eligScheme, language: lang }),
    });
    const data = await res.json();
    setEligVerdict({ verdict: data.verdict, label: data.label, case_packet_id: data.case_packet_id });
  };

  const loadDocs = async (scheme: string) => {
    setEligScheme(null);
    const res = await fetch(`${API_BASE}/v1/documents/${scheme}`);
    if (res.ok) setDocsView(await res.json());
  };

  const escalateNow = async () => {
    const res = await fetch(`${API_BASE}/v1/escalate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason: text.trim() || 'Farmer tapped Talk to an officer',
        answers_json: { language: lang },
      }),
    });
    const data = await res.json();
    setResponse({
      status: 'ESCALATED',
      intent: 'escalate',
      answer: `Case Packet ${data.id} created. A KVK / CSC officer will review your request.`,
      citations: [],
      document_checklist: [],
      next_steps: [],
      case_packet_id: data.id,
      disclaimer: 'Do not share Aadhaar, bank account numbers, or land record numbers in chat.',
    });
  };

  const badgeColor =
    response?.status === 'ANSWERED'
      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
      : response?.status === 'STALE_WARNING'
      ? 'bg-amber-100 text-amber-950 border-amber-400'
      : response?.status === 'CONFLICT'
      ? 'bg-orange-100 text-orange-950 border-orange-400'
      : 'bg-rose-100 text-rose-950 border-rose-400';

  return (
    <div className="min-h-screen bg-[#f4f7f2] text-[#111f15]">
      <header className="sticky top-0 z-10 border-b border-[#c5d4be] bg-[#14532d] text-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight">{LABELS.title[lang]}</h1>
            <p className="text-xs text-emerald-100">{LABELS.subtitle[lang]}</p>
          </div>
          <div className="flex rounded-lg bg-white/15 p-1 text-xs font-bold">
            {(['en', 'hi', 'mr'] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`rounded px-2.5 py-1.5 ${lang === l ? 'bg-white text-[#14532d]' : 'text-white'}`}
              >
                {l === 'en' ? 'EN' : l === 'hi' ? 'हिं' : 'मरा'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        {/* Big Tap-to-Speak Button */}
        <button
          type="button"
          onClick={toggleVoice}
          className={`flex w-full items-center justify-center gap-3 rounded-2xl py-5 text-lg font-bold shadow-md transition ${
            listening ? 'bg-rose-700 text-white animate-pulse' : 'bg-[#14532d] text-white active:scale-[0.99]'
          }`}
        >
          {listening ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
          {LABELS.speak[lang]}
        </button>

        {/* Text Fallback Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendChat();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={LABELS.placeholder[lang]}
            className="flex-1 rounded-xl border-2 border-[#8ca882] bg-white px-4 py-3 text-base focus:border-[#14532d] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl bg-[#166534] px-5 py-3 text-white font-bold disabled:opacity-60"
            aria-label="Send"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </form>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            onClick={() => startEligibility('pm-kisan')}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#14532d] bg-white px-3 py-3 text-sm font-bold text-[#14532d]"
          >
            <ClipboardCheck className="h-5 w-5" /> {LABELS.checkElig[lang]}
          </button>
          <button
            onClick={() => loadDocs('pm-kisan')}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#14532d] bg-white px-3 py-3 text-sm font-bold text-[#14532d]"
          >
            <FileText className="h-5 w-5" /> {LABELS.docsSteps[lang]}
          </button>
          <button
            onClick={escalateNow}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-amber-700 bg-amber-50 px-3 py-3 text-sm font-bold text-amber-950"
          >
            <PhoneCall className="h-5 w-5" /> {LABELS.talkOfficer[lang]}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-3 text-sm font-medium text-rose-900">
            {error}
          </div>
        )}

        {/* Answer Card */}
        {response && (
          <section className="rounded-2xl border-2 border-[#c5d4be] bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeColor}`}>
                {response.status === 'ANSWERED' ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {response.status}
              </span>
              <button
                onClick={() => togglePlay(response.answer)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#8ca882] px-3 py-1.5 text-xs font-bold text-[#14532d]"
              >
                {speaking ? <Square className="h-4 w-4 text-rose-600" /> : <Volume2 className="h-4 w-4" />}
                {speaking ? 'Stop' : 'Play'}
              </button>
            </div>

            <p className="text-lg leading-relaxed text-[#111f15]">{response.answer}</p>

            {response.citations.length > 0 && (
              <div className="space-y-2 border-t border-[#dde7d8] pt-3">
                {response.citations.map((c) => (
                  <a
                    key={c.source_id}
                    href={c.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl border border-[#b9cbb3] bg-[#f7faf5] p-3 text-sm"
                  >
                    <div className="font-bold text-[#14532d]">{c.source_title}</div>
                    <div className="text-xs text-[#3f5344]">
                      {c.publisher} · Last updated: <strong>{c.last_updated}</strong>
                      {c.is_stale ? ' · STALE' : ''}
                    </div>
                  </a>
                ))}
              </div>
            )}

            <p className="text-xs text-[#4b6050]">{response.disclaimer}</p>
          </section>
        )}

        {/* Preliminary Eligibility Checklist */}
        {eligScheme && (
          <section className="rounded-2xl border-2 border-[#14532d] bg-white p-5 space-y-4">
            <h2 className="text-lg font-bold text-[#14532d]">
              {eligScheme.toUpperCase()} Eligibility (Preliminary)
            </h2>
            {eligQuestions.map((q) => (
              <div key={q.id} className="rounded-xl bg-[#f4f7f2] p-3 space-y-2">
                <p className="text-sm font-semibold">{q.text}</p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => answerElig(q.id, opt)}
                      className="rounded-lg border border-[#14532d] bg-white px-3 py-1.5 text-xs font-bold text-[#14532d] hover:bg-[#14532d] hover:text-white"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button
              onClick={getEligResult}
              className="w-full rounded-xl bg-[#14532d] py-3 text-sm font-bold text-white"
            >
              Evaluate Preliminary Result
            </button>
            {eligVerdict && (
              <div className="rounded-xl border border-amber-400 bg-amber-50 p-3 text-sm font-bold text-amber-950">
                Verdict: {eligVerdict.verdict} ({eligVerdict.label})
                {eligVerdict.case_packet_id ? ` — Case Packet: ${eligVerdict.case_packet_id}` : ''}
              </div>
            )}
          </section>
        )}

        {/* Documents & Steps */}
        {docsView && (
          <section className="rounded-2xl border-2 border-[#c5d4be] bg-white p-5 space-y-3">
            <h2 className="text-lg font-bold text-[#14532d]">
              Documents & Next Steps ({docsView.scheme_id.toUpperCase()})
            </h2>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {docsView.documents.map((d, i) => (
                <li key={i}>
                  <strong>{d.name}</strong> — {d.note}
                </li>
              ))}
            </ul>
            <ol className="list-decimal list-inside space-y-1 text-sm border-t pt-3">
              {docsView.steps.map((s) => (
                <li key={s.order}>
                  {s.text} <span className="text-xs text-[#4b6050]">({s.where})</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
    </div>
  );
}
