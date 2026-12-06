export function validateJsonExtension(value, origin) {
  const errors = [];
  const object = (item) => item !== null && typeof item === "object" && !Array.isArray(item);
  const add = (path, message) => errors.push({ path, message });
  if (!object(value)) add("$", "ساختار باید یک آبجکت JSON باشد.");
  else {
    if (value.schemaVersion !== 1) add("$.schemaVersion", "نسخهٔ مستند این ساختار ۱ است.");
    if (typeof value.layout !== "string" || !value.layout.trim() || /^<.+>$/.test(value.layout)) add("$.layout", "مقدار layout تأییدشدهٔ محیط را وارد کن.");
    if (!Array.isArray(value.sections)) add("$.sections", "بخش‌ها باید آرایه باشند.");
    else for (const [i, section] of value.sections.entries()) {
      if (!object(section) || !Array.isArray(section.items)) add(`$.sections[${i}]`, "بخش باید آبجکت و items آرایه باشد.");
    }
  }
  return { valid: errors.length === 0, complete: false, errors, docs: `${origin}/json-extension-schema`,
    note: "این بررسی فقط ساختار شناخته‌شده را می‌سنجد. پشتیبانی layout، typeها و rules زمان اجرا را در محیط مقصد تأیید کن." };
}
