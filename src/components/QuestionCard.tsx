import { useState } from "react";
import { Check, X, ChevronDown, ChevronUp } from "lucide-react";
import HighlightableText, { TextMark } from "./HighlightableText";
import type { Question } from "@/data/questions";

interface QuestionCardProps {
  question: Question;
  index: number;
  marks: TextMark[];
  onMarksChange: (questionId: string, marks: TextMark[]) => void;
  onAnswer?: (questionId: string, answer: string, correct: boolean) => void;
}

const QuestionCard = ({ question, index, marks, onMarksChange, onAnswer }: QuestionCardProps) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const answered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === question.correctAnswer;

  const handleSelect = (letter: string) => {
    if (answered) return;
    setSelectedAnswer(letter);
    onAnswer?.(question.id, letter, letter === question.correctAnswer);
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-card animate-fade-in overflow-hidden">
      <div className="p-5 md:p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
            Questão {index + 1}
          </span>
        </div>

        <div className="mb-5">
          <HighlightableText
            text={question.statement}
            questionId={question.id}
            marks={marks}
            onMarksChange={onMarksChange}
          />
        </div>

        <div className="space-y-2">
          {question.options.map((option) => {
            const isSelected = selectedAnswer === option.letter;
            const isRight = option.letter === question.correctAnswer;

            let optionStyle = "border-border hover:border-primary/30 hover:bg-muted/50";
            if (answered) {
              if (isRight) optionStyle = "border-success bg-success/5 text-foreground";
              else if (isSelected && !isRight) optionStyle = "border-destructive bg-destructive/5 text-foreground";
              else optionStyle = "border-border opacity-60";
            }

            return (
              <button
                key={option.letter}
                onClick={() => handleSelect(option.letter)}
                disabled={answered}
                className={`w-full text-left p-3.5 rounded-lg border-2 transition-all duration-200 flex items-start gap-3 ${optionStyle}`}
              >
                <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  answered && isRight
                    ? "bg-success text-success-foreground border-success"
                    : answered && isSelected
                    ? "bg-destructive text-destructive-foreground border-destructive"
                    : "border-border text-muted-foreground"
                }`}>
                  {answered && isRight ? <Check className="w-3.5 h-3.5" /> :
                   answered && isSelected ? <X className="w-3.5 h-3.5" /> :
                   option.letter}
                </span>
                <span className="text-sm leading-relaxed pt-0.5">{option.text}</span>
              </button>
            );
          })}
        </div>

        {answered && question.explanation && (
          <div className="mt-4">
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              {showExplanation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {showExplanation ? "Ocultar explicação" : "Ver explicação"}
            </button>
            {showExplanation && (
              <div className="mt-2 p-3 bg-muted rounded-lg text-sm text-muted-foreground leading-relaxed animate-fade-in">
                {question.explanation}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionCard;
