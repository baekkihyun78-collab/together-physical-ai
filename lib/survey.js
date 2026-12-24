// 화면 입력에서 문항에 맞는 답만 골라냅니다. 빠진 필수 문항이 있으면 error를 돌려줍니다.
export function cleanAnswers(questions, input) {
  const answers = {};
  for (const q of questions) {
    const v = input?.[q.id];
    if (q.type === "one" && q.options.includes(v)) answers[q.id] = v;
    if (q.type === "many" && Array.isArray(v)) { const picked = q.options.filter((o) => v.includes(o)); if (picked.length) answers[q.id] = picked; }
    if (q.type === "text" && typeof v === "string" && v.trim()) answers[q.id] = v.trim().slice(0, q.max);
    if (q.required && !(q.id in answers)) return { error: `꼭 필요한 문항이 비어 있습니다: ${q.label}`, answers };
  }
  if (!Object.keys(answers).length) return { error: "한 문항 이상 답해 주세요.", answers };
  return { answers };
}

export function countAnswers(q, rows) {
  const given = rows.map((r) => r.answers?.[q.id]).filter((v) => v !== undefined);
  return q.options.map((o) => ({ option: o, count: given.filter((v) => (Array.isArray(v) ? v.includes(o) : v === o)).length }));
}

// 엑셀이 수식으로 실행하지 않도록 =, +, -, @ 등으로 시작하는 칸 앞에 작은따옴표를 붙입니다.
const cell = (v) => {
  const s = Array.isArray(v) ? v.join(", ") : String(v ?? "");
  return `"${(/^\s*[=+\-@\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`;
};
export function toCsv(questions, rows) {
  const lines = [["응답 시각", ...questions.map((q) => q.label)], ...rows.map((r) => [r.created_at, ...questions.map((q) => r.answers?.[q.id])])];
  return "\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n");
}
