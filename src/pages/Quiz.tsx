import { useState } from "react";
import Header from "@/components/Header";
import QuestionCard from "@/components/QuestionCard";
import { TextMark } from "@/components/HighlightableText";
import { subjects, getRandomQuestions } from "@/data/questions";
import { CheckCircle, XCircle, Play, RotateCcw } from "lucide-react";

const Quiz = () => {
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState(10);
  const [started, setStarted] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<ReturnType<typeof getRandomQuestions>>([]);
  const [marks, setMarks] = useState<Record<string, TextMark[]>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});

  const toggleSubject = (id: string) => {
    setSelectedSubjects(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const startQuiz = () => {
    const questions = getRandomQuestions(selectedSubjects, questionCount);
    setQuizQuestions(questions);
    setResults({});
    setMarks({});
    setStarted(true);
  };

  const resetQuiz = () => {
    setStarted(false);
    setQuizQuestions([]);
    setResults({});
    setMarks({});
  };

  const answered = Object.keys(results).length;
  const correct = Object.values(results).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-8 max-w-3xl">
        {!started ? (
          <div className="animate-fade-in">
            <h1 className="font-display text-2xl font-bold mb-2">Simulado</h1>
            <p className="text-muted-foreground mb-6">Selecione as matérias e a quantidade de questões para montar seu simulado personalizado.</p>

            <div className="bg-card rounded-xl border border-border p-5 shadow-card mb-6">
              <h2 className="font-semibold mb-3">Matérias</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6">
                {subjects.map(s => (
                  <button
                    key={s.id}
                    onClick={() => toggleSubject(s.id)}
                    className={`text-left p-3 rounded-lg border-2 text-sm transition-all ${
                      selectedSubjects.includes(s.id)
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border hover:border-primary/30 text-muted-foreground"
                    }`}
                  >
                    <span className="mr-1.5">{s.icon}</span>
                    {s.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedSubjects(subjects.map(s => s.id))}
                  className="text-xs text-primary hover:underline"
                >
                  Selecionar todas
                </button>
                <button
                  onClick={() => setSelectedSubjects([])}
                  className="text-xs text-muted-foreground hover:underline"
                >
                  Limpar
                </button>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-5 shadow-card mb-6">
              <h2 className="font-semibold mb-3">Quantidade de Questões</h2>
              <div className="flex items-center gap-3">
                {[10, 20, 40, 80].map(n => (
                  <button
                    key={n}
                    onClick={() => setQuestionCount(n)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                      questionCount === n
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startQuiz}
              disabled={selectedSubjects.length === 0}
              className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold shadow-brand hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              Iniciar Simulado
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-display text-2xl font-bold">Simulado</h1>
              <button onClick={resetQuiz} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <RotateCcw className="w-4 h-4" /> Novo simulado
              </button>
            </div>

            {answered > 0 && (
              <div className="bg-card rounded-xl border border-border p-4 mb-6 flex items-center gap-4 shadow-card">
                <div className="flex items-center gap-1.5 text-sm">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <span className="font-medium">{correct} corretas</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm">
                  <XCircle className="w-4 h-4 text-destructive" />
                  <span className="font-medium">{answered - correct} incorretas</span>
                </div>
                <span className="text-sm text-muted-foreground ml-auto">
                  {answered}/{quizQuestions.length} · {Math.round((correct / answered) * 100)}%
                </span>
              </div>
            )}

            <div className="space-y-5">
              {quizQuestions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={i}
                  marks={marks[q.id] || []}
                  onMarksChange={(qId, m) => setMarks(prev => ({ ...prev, [qId]: m }))}
                  onAnswer={(qId, _, c) => setResults(prev => ({ ...prev, [qId]: c }))}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
