import { useEffect, useRef } from 'react';
import { sanitizeHtml } from '../utils/sanitize';

const TOOLS = [
  { command: 'bold', label: 'B', title: 'Bold', className: 'font-bold' },
  { command: 'italic', label: 'I', title: 'Italic', className: 'italic' },
  { command: 'underline', label: 'U', title: 'Underline', className: 'underline' },
  { command: 'insertUnorderedList', label: '• List', title: 'Bulleted list' },
  { command: 'insertOrderedList', label: '1. List', title: 'Numbered list' },
];

// Lightweight rich text editor (contentEditable). Output HTML is sanitised before it is
// passed to onChange, and is only ever rendered back through the sanitiser.
export default function RichTextEditor({ initialValue = '', onChange, placeholder }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = sanitizeHtml(initialValue);
    // set once on mount; the editor owns its content afterwards
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emitChange = () => {
    const html = editorRef.current.innerHTML;
    onChange(html === '<br>' ? '' : sanitizeHtml(html));
  };

  const run = (command) => {
    editorRef.current.focus();
    document.execCommand(command);
    emitChange();
  };

  return (
    <div className="rounded-lg border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200">
      <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1">
        {TOOLS.map((tool) => (
          <button
            key={tool.command}
            type="button"
            title={tool.title}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run(tool.command)}
            className={`rounded px-2 py-0.5 text-sm text-slate-700 hover:bg-slate-200 ${tool.className ?? ''}`}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Description"
        data-placeholder={placeholder}
        onInput={emitChange}
        className="min-h-[110px] px-3 py-2 text-sm text-slate-800 outline-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)] [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}
