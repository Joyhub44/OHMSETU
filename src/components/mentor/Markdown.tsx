import { Fragment, type ReactNode } from "react";

/**
 * Small, safe Markdown renderer for mentor replies. It builds React elements
 * (never raw HTML), so model output cannot inject markup or scripts.
 * Supports headings, lists, blockquotes, fenced code, tables, bold, italics, inline code and links.
 */
function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${keyBase}-${i++}`;
    if (m[1]) out.push(<code key={k} className="rounded bg-navy-800 px-1 py-0.5 font-mono text-[0.85em] text-cyan-bright">{t.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k} className="text-heading">{t.slice(2, -2)}</strong>);
    else if (m[3]) out.push(<em key={k}>{t.slice(1, -1)}</em>);
    else if (m[4]) {
      const lm = /\[([^\]]+)\]\(([^)\s]+)\)/.exec(t)!;
      const href = lm[2];
      const internal = href.startsWith("/") && !href.startsWith("//");
      const external = href.startsWith("https://");
      out.push(
        internal || external ? (
          <a key={k} href={href} className="text-cyan-ohm underline" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {lm[1]}
          </a>
        ) : (
          lm[1]
        ),
      );
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const BLOCK_START = /^(```|#{1,4}\s|\s*\||\s*([-*]|\d+\.)\s+|>)/;

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={k++} className="my-2 overflow-x-auto rounded-lg border border-line bg-navy-950 p-3 font-mono text-xs text-ink">
          {code.join("\n")}
        </pre>,
      );
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      const cls = h[1].length <= 2 ? "mt-4 text-lg font-semibold text-heading" : "mt-3 font-semibold text-heading";
      blocks.push(
        <p key={k++} className={cls}>
          {inline(h[2], `h${k}`)}
        </p>,
      );
      i++;
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      blocks.push(
        <div key={k++} className="overflow-x-auto">
          <table className="my-2 w-full text-left text-sm">
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-b border-line/60">
                  {r.map((c, ci) =>
                    ri === 0 ? (
                      <th key={ci} className="px-2 py-1 font-semibold text-heading">
                        {inline(c, `t${ri}-${ci}`)}
                      </th>
                    ) : (
                      <td key={ci} className="px-2 py-1">
                        {inline(c, `t${ri}-${ci}`)}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      const cls = `my-2 space-y-1 pl-5 ${ordered ? "list-decimal" : "list-disc"}`;
      const lis = items.map((it, j) => <li key={j}>{inline(it, `l${k}-${j}`)}</li>);
      blocks.push(
        ordered ? (
          <ol key={k++} className={cls}>
            {lis}
          </ol>
        ) : (
          <ul key={k++} className={cls}>
            {lis}
          </ul>
        ),
      );
      continue;
    }
    if (line.startsWith(">")) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) q.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(
        <blockquote key={k++} className="my-2 border-l-2 border-warn pl-3 text-warn">
          {inline(q.join(" "), `q${k}`)}
        </blockquote>,
      );
      continue;
    }
    if (line.trim() === "") {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() !== "" && !BLOCK_START.test(lines[i])) para.push(lines[i++]);
    if (para.length === 0) para.push(lines[i++]);
    blocks.push(
      <p key={k++} className="my-2">
        {inline(para.join(" "), `p${k}`)}
      </p>,
    );
  }
  return <Fragment>{blocks}</Fragment>;
}
