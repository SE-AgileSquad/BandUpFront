export type Translate = (text: string, ...values: unknown[]) => string;

export const english: Translate = (text, ...values) =>
  values.length ? text.replace(/\{(\d+)\}/g, (_, i) => String(values[i])) : text;
