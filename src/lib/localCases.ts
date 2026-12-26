export interface LocalCasePacket {
  id: string;
  ticket_code: string;
  farmer_name: string;
  language: string;
  district: string;
  scheme_id: string | null;
  question: string;
  reason: string;
  missing_facts: string[];
  status: 'open' | 'in_review' | 'resolved';
  officer_notes: string;
  created_at: string;
}

const STORAGE_KEY = 'bijuka_local_cases';

export function readLocalCases(): LocalCasePacket[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalCase(packet: LocalCasePacket): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalCases().filter((c) => c.ticket_code !== packet.ticket_code);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([packet, ...existing].slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}
