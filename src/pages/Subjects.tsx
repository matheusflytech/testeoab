import { Link } from "react-router-dom";
import Header from "@/components/Header";
import { subjects } from "@/data/questions";

const Subjects = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-8">
        <h1 className="font-display text-2xl font-bold mb-6">Matérias</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((s, i) => (
            <Link
              key={s.id}
              to={`/materias/${s.id}`}
              className="bg-card rounded-xl p-5 border border-border shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all animate-fade-in flex items-center gap-4"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <span className="text-3xl">{s.icon}</span>
              <div>
                <h3 className="font-semibold">{s.name}</h3>
                <p className="text-sm text-muted-foreground">{s.questionCount} questões</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Subjects;
