import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import QuestionCard from "@/components/QuestionCard";
import { TextMark } from "@/components/HighlightableText";
import { subjects, getQuestionsBySubject } from "@/data/questions";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";

const SubjectStudy = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = subjects.find(s => s.id === subjectId);
  const questions = subjectId ? getQuestionsBySubject(subjectId) : [];
  const [marks, setMarks] = useState<Record<string, TextMark[]>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});

  const handleMarksChange = (qId: string, newMarks: TextMark[]) => {
    setMarks(prev => ({ ...prev, [qId]: newMarks }));
  };

  const handleAnswer = (qId: string, _answer: string, correct: boolean) => {
    setResults(prev => ({ ...prev, [qId]: correct }));
  };

  const answered = Object.keys(results).length;
  const correct = Object.values(results).filter(Boolean).length;

  if (!subject) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Matéria não encontrada.</p>
          <Link to="/materias" className="text-primary mt-4 inline-block">Voltar para matérias</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-8 max-w-3xl">
        <Link to="/materias" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">{subject.icon}</span>
          <div>
            <h1 className="font-display text-2xl font-bold">{subject.name}</h1>
            <p className="text-sm text-muted-foreground">{questions.length} questões</p>
          </div>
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
            <span className="text-sm text-muted-foreground ml-auto">{answered}/{questions.length} respondidas</span>
          </div>
        )}

        <div className="space-y-5">
          {questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={i}
              marks={marks[q.id] || []}
              onMarksChange={handleMarksChange}
              onAnswer={handleAnswer}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubjectStudy;
