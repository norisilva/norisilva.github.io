const oneLine = (text) => text.replace(/\s+/g, " ").trim();

function checkLength(field, shortText) {
  const isShort = oneLine(field.value).length < field.minLength;
  field.setCustomValidity(isShort ? shortText : "");
}

export function readForm(form, shortText) {
  for (const field of form.elements) if (field.minLength > 0) checkLength(field, shortText);
  if (!form.reportValidity()) return null;
  return Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, oneLine(value)]));
}
