import { Link } from "react-router-dom";
import Header from "@/components/Header";
import logo from "@/assets/logo-oab1.png";
import { subjects } from "@/data/questions";
import { BookOpen, Target, Trophy } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden py-20 md:py-28">
          <div className="absolute inset-0 bg-gradient-subtle opacity-60" />
          <div className="container relative z-10 text-center">
            <img src={logo} alt="OAB1" className="h-14 mx-auto mb-6 animate-fade-in" />
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              Banco de Questões <span className="text-gradient-brand">OAB</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              Estude com questões organizadas por matéria, faça simulados personalizados e utilize ferramentas de marcação para otimizar seus estudos.
            </p>
            <div className="flex items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Link to="/materias" className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold shadow-brand hover:opacity-90 transition-all">
                Estudar por Matéria
              </Link>
              <Link to="/simulado" className="px-6 py-3 bg-card text-foreground border border-border rounded-xl font-semibold shadow-card hover:shadow-elevated transition-all">
                Iniciar Simulado
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 container">
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              { icon: BookOpen, title: "14 Matérias", desc: "Questões abrangendo todas as disciplinas do Exame de Ordem." },
              { icon: Target, title: "Simulado Personalizado", desc: "Monte simulados com múltiplas matérias e quantidade de questões." },
              { icon: Trophy, title: "Ferramentas de Estudo", desc: "Marca-texto, sublinhado colorido e anotações nas questões." },
            ].map((f, i) => (
              <div key={i} className="bg-card rounded-xl p-6 border border-border shadow-card hover:shadow-elevated transition-all animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <f.icon className="w-8 h-8 text-primary mb-3" />
                <h3 className="font-display font-semibold text-lg mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Subject Grid */}
          <h2 className="font-display text-2xl font-bold mb-6">Matérias Disponíveis</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subjects.map((s, i) => (
              <Link
                key={s.id}
                to={`/materias/${s.id}`}
                className="bg-card rounded-xl p-4 border border-border shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all animate-fade-in"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <span className="text-2xl mb-2 block">{s.icon}</span>
                <h3 className="font-semibold text-sm mb-1">{s.name}</h3>
                <p className="text-xs text-muted-foreground">{s.questionCount} questões</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
