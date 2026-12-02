export function toPlainText(text: string) {
    const plainText = text
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|li|h[1-6]|blockquote)>/gi, "\n")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;|&#160;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">");
    return plainText;
}

export function countWords(text: string) {
    const trimmed = toPlainText(text).trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
}
