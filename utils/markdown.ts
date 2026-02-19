const escapeHtml = (text: string) => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const sanitizeUrl = (rawUrl: string) => {
  const url = rawUrl.trim();

  if (/^(https?:|mailto:|\/|#)/i.test(url)) {
    return escapeHtml(url);
  }

  return "#";
};

const parseInlineMarkdown = (text: string) => {
  let parsed = escapeHtml(text);

  parsed = parsed.replace(/`([^`]+)`/g, "<code>$1</code>");
  parsed = parsed.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  parsed = parsed.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  parsed = parsed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, url: string) => {
    const safeHref = sanitizeUrl(url);
    return `<a href=\"${safeHref}\" target=\"_blank\" rel=\"noreferrer noopener\">${label}</a>`;
  });

  return parsed;
};

const renderMarkdown = (markdown: string) => {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const blocks = normalized.split(/\n\s*\n/);

  const renderedBlocks = blocks
    .map((block) => {
      const trimmed = block.trim();

      if (!trimmed) {
        return "";
      }

      const lines = trimmed.split("\n");
      const isList = lines.every((line) => /^-\s+/.test(line));

      if (isList) {
        const items = lines
          .map((line) => line.replace(/^-\s+/, ""))
          .map((line) => `<li>${parseInlineMarkdown(line)}</li>`)
          .join("");

        return `<ul>${items}</ul>`;
      }

      const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const content = parseInlineMarkdown(headingMatch[2]);
        return `<h${level}>${content}</h${level}>`;
      }

      const paragraph = lines.map((line) => parseInlineMarkdown(line)).join("<br />");
      return `<p>${paragraph}</p>`;
    })
    .filter(Boolean)
    .join("");

  return renderedBlocks || "<p></p>";
};

export { renderMarkdown };