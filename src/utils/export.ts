import type { Note } from '@/types';

function checklistToMarkdown(note: Note): string {
  return note.checklist
    .map((item) => `- [${item.done ? 'x' : ' '}] ${item.text}`)
    .join('\n');
}

function noteToMarkdown(note: Note): string {
  const parts: string[] = [];
  if (note.title) parts.push(`# ${note.title}\n`);
  if (note.type === 'checklist') {
    parts.push(checklistToMarkdown(note));
  } else if (note.content) {
    parts.push(note.content);
  }
  if (note.labels.length) {
    parts.push(`\n_Labels: ${note.labels.join(', ')}_`);
  }
  if (note.reminderAt) {
    parts.push(`\n_Reminder: ${new Date(note.reminderAt).toLocaleString()}_`);
  }
  return parts.join('\n');
}

export function exportNoteAsMarkdown(note: Note) {
  const md = noteToMarkdown(note);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(note.title || 'note').replace(/[^\w\-]+/g, '_')}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function printNote(note: Note) {
  const w = window.open('', '_blank');
  if (!w) return;
  const html = `<!doctype html><html><head><title>${note.title || 'Note'}</title>
    <style>
      body{font-family:Inter,system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#222;line-height:1.6}
      h1{font-size:22px;margin-bottom:16px}
      .meta{color:#888;font-size:12px;margin-top:24px;border-top:1px solid #eee;padding-top:12px}
      ul{padding-left:20px}
      .check{text-decoration:line-through;opacity:.6}
    </style></head><body>
    <h1>${escapeHtml(note.title || 'Untitled')}</h1>
    ${
      note.type === 'checklist'
        ? `<ul>${note.checklist
            .map(
              (i) =>
                `<li class="${i.done ? 'check' : ''}">${i.done ? '☑' : '☐'} ${escapeHtml(i.text)}</li>`,
            )
            .join('')}</ul>`
        : `<p>${escapeHtml(note.content).replace(/\n/g, '<br/>')}</p>`
    }
    <div class="meta">${note.labels.length ? 'Labels: ' + note.labels.join(', ') + '<br/>' : ''}${new Date(note.updatedAt).toLocaleString()}</div>
    <script>window.onload=()=>window.print();</script>
    </body></html>`;
  w.document.write(html);
  w.document.close();
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
