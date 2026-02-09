import { useState, useRef, useCallback } from "react";
import { Highlighter, Underline, X, MessageSquare, Palette } from "lucide-react";

export type MarkType = "highlight" | "underline";
export type MarkColor = "yellow" | "green" | "pink" | "blue" | "orange";

export interface TextMark {
  id: string;
  start: number;
  end: number;
  type: MarkType;
  color: MarkColor;
  note?: string;
}

interface HighlightableTextProps {
  text: string;
  questionId: string;
  marks: TextMark[];
  onMarksChange: (questionId: string, marks: TextMark[]) => void;
}

const COLORS: { key: MarkColor; bg: string; label: string }[] = [
  { key: "yellow", bg: "bg-highlight-yellow", label: "Amarelo" },
  { key: "green", bg: "bg-highlight-green", label: "Verde" },
  { key: "pink", bg: "bg-highlight-pink", label: "Rosa" },
  { key: "blue", bg: "bg-highlight-blue", label: "Azul" },
  { key: "orange", bg: "bg-highlight-orange", label: "Laranja" },
];

const colorMap: Record<MarkColor, string> = {
  yellow: "hsl(50, 100%, 70%)",
  green: "hsl(120, 60%, 70%)",
  pink: "hsl(330, 80%, 75%)",
  blue: "hsl(210, 80%, 75%)",
  orange: "hsl(25, 90%, 70%)",
};

const HighlightableText = ({ text, questionId, marks, onMarksChange }: HighlightableTextProps) => {
  const [selectedColor, setSelectedColor] = useState<MarkColor>("yellow");
  const [markType, setMarkType] = useState<MarkType>("highlight");
  const [showToolbar, setShowToolbar] = useState(false);
  const [toolbarPos, setToolbarPos] = useState({ x: 0, y: 0 });
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseUp = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !containerRef.current) return;

    const range = selection.getRangeAt(0);
    const containerEl = containerRef.current.querySelector("[data-text-content]");
    if (!containerEl || !containerEl.contains(range.startContainer)) return;

    // Calculate text offsets
    const getTextOffset = (node: Node, offset: number): number => {
      let totalOffset = 0;
      const walker = document.createTreeWalker(containerEl, NodeFilter.SHOW_TEXT);
      let currentNode: Node | null;
      while ((currentNode = walker.nextNode())) {
        if (currentNode === node) {
          return totalOffset + offset;
        }
        totalOffset += (currentNode.textContent?.length || 0);
      }
      return totalOffset;
    };

    const start = getTextOffset(range.startContainer, range.startOffset);
    const end = getTextOffset(range.endContainer, range.endOffset);

    if (start === end) return;

    const rect = range.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();

    setToolbarPos({
      x: rect.left - containerRect.left + rect.width / 2,
      y: rect.top - containerRect.top - 10,
    });
    setShowToolbar(true);

    // Store selection info for later use
    (containerRef.current as any).__pendingSelection = { start: Math.min(start, end), end: Math.max(start, end) };
  }, []);

  const applyMark = () => {
    const pending = (containerRef.current as any)?.__pendingSelection;
    if (!pending) return;

    const newMark: TextMark = {
      id: `mark-${Date.now()}`,
      start: pending.start,
      end: pending.end,
      type: markType,
      color: selectedColor,
    };

    onMarksChange(questionId, [...marks, newMark]);
    setShowToolbar(false);
    window.getSelection()?.removeAllRanges();
  };

  const removeMark = (markId: string) => {
    onMarksChange(questionId, marks.filter(m => m.id !== markId));
  };

  const saveNote = (markId: string) => {
    onMarksChange(questionId, marks.map(m => m.id === markId ? { ...m, note: noteText } : m));
    setEditingNote(null);
    setNoteText("");
  };

  // Render text with marks
  const renderMarkedText = () => {
    if (marks.length === 0) return text;

    // Build character-level mark info
    const charMarks: (TextMark | null)[] = new Array(text.length).fill(null);
    // Later marks override earlier ones
    marks.forEach(mark => {
      for (let i = mark.start; i < mark.end && i < text.length; i++) {
        charMarks[i] = mark;
      }
    });

    const segments: { text: string; mark: TextMark | null }[] = [];
    let currentMark = charMarks[0];
    let currentText = text[0] || "";

    for (let i = 1; i < text.length; i++) {
      if (charMarks[i]?.id === currentMark?.id) {
        currentText += text[i];
      } else {
        segments.push({ text: currentText, mark: currentMark });
        currentMark = charMarks[i];
        currentText = text[i];
      }
    }
    if (currentText) segments.push({ text: currentText, mark: currentMark });

    return segments.map((seg, i) => {
      if (!seg.mark) return <span key={i}>{seg.text}</span>;

      const style: React.CSSProperties = seg.mark.type === "highlight"
        ? { backgroundColor: colorMap[seg.mark.color], borderRadius: "2px", padding: "1px 0" }
        : { borderBottom: `2px solid ${colorMap[seg.mark.color]}`, paddingBottom: "1px" };

      return (
        <span
          key={i}
          style={style}
          className="relative group cursor-pointer"
          title={seg.mark.note ? `📝 ${seg.mark.note}` : "Clique direito para opções"}
        >
          {seg.text}
          {seg.mark.note && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
          )}
        </span>
      );
    });
  };

  const marksWithNotes = marks.filter(m => m.note);

  return (
    <div ref={containerRef} className="relative">
      {/* Mark Controls */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setMarkType("highlight")}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
              markType === "highlight" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            Marca-texto
          </button>
          <button
            onClick={() => setMarkType("underline")}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
              markType === "underline" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Underline className="w-3.5 h-3.5" />
            Sublinhado
          </button>
        </div>
        <div className="flex items-center gap-1">
          <Palette className="w-3.5 h-3.5 text-muted-foreground" />
          {COLORS.map(c => (
            <button
              key={c.key}
              onClick={() => setSelectedColor(c.key)}
              className={`w-5 h-5 rounded-full transition-all border-2 ${
                selectedColor === c.key ? "border-foreground scale-125" : "border-transparent"
              }`}
              style={{ backgroundColor: colorMap[c.key] }}
              title={c.label}
            />
          ))}
        </div>
        {marks.length > 0 && (
          <button
            onClick={() => onMarksChange(questionId, [])}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10 rounded-md transition-all"
          >
            <X className="w-3.5 h-3.5" />
            Limpar tudo
          </button>
        )}
      </div>

      {/* Text Content */}
      <div
        data-text-content
        onMouseUp={handleMouseUp}
        className="leading-relaxed text-card-foreground select-text"
      >
        {renderMarkedText()}
      </div>

      {/* Floating Toolbar */}
      {showToolbar && (
        <div
          className="absolute z-50 bg-card border border-border rounded-xl shadow-elevated px-3 py-2 flex items-center gap-2 animate-scale-in"
          style={{
            left: `${toolbarPos.x}px`,
            top: `${toolbarPos.y}px`,
            transform: "translate(-50%, -100%)",
          }}
        >
          <button
            onClick={applyMark}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:opacity-90 transition-all"
          >
            {markType === "highlight" ? <Highlighter className="w-3.5 h-3.5" /> : <Underline className="w-3.5 h-3.5" />}
            Aplicar
          </button>
          <button
            onClick={() => setShowToolbar(false)}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-all"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Marks list with notes */}
      {marks.length > 0 && (
        <div className="mt-3 space-y-1">
          {marks.map(mark => (
            <div key={mark.id} className="flex items-center gap-2 text-xs">
              <span
                className="w-3 h-3 rounded-sm flex-shrink-0"
                style={{
                  backgroundColor: mark.type === "highlight" ? colorMap[mark.color] : "transparent",
                  borderBottom: mark.type === "underline" ? `2px solid ${colorMap[mark.color]}` : undefined,
                  border: mark.type === "highlight" ? undefined : `1px solid ${colorMap[mark.color]}`,
                }}
              />
              <span className="text-muted-foreground truncate max-w-[200px]">
                "{text.slice(mark.start, Math.min(mark.end, mark.start + 30))}..."
              </span>
              {editingNote === mark.id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && saveNote(mark.id)}
                    placeholder="Sua anotação..."
                    className="px-2 py-1 text-xs border border-input rounded-md bg-background w-40"
                    autoFocus
                  />
                  <button onClick={() => saveNote(mark.id)} className="text-primary hover:text-primary/80">✓</button>
                  <button onClick={() => setEditingNote(null)} className="text-muted-foreground hover:text-foreground">✕</button>
                </div>
              ) : (
                <>
                  {mark.note && <span className="text-muted-foreground italic">📝 {mark.note}</span>}
                  <button
                    onClick={() => { setEditingNote(mark.id); setNoteText(mark.note || ""); }}
                    className="text-muted-foreground hover:text-primary"
                    title="Anotar"
                  >
                    <MessageSquare className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => removeMark(mark.id)}
                    className="text-muted-foreground hover:text-destructive"
                    title="Remover"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HighlightableText;
