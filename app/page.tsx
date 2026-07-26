import Link from "next/link";
import { Code2, BookOpen, Brain, Trophy, ArrowRight, Terminal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: BookOpen,
    title: "Tuzilgan darslar",
    description: "Bosqichma-bosqich JavaScript darslari — asoslardan zamonaviy kontseptsiyalargacha.",
  },
  {
    icon: Code2,
    title: "Interaktiv kod muharriri",
    description: "Brauzerda JavaScript kodini yozing va natijani darhol ko'ring.",
  },
  {
    icon: Brain,
    title: "Bilimingizni tekshiring",
    description: "Har bir darsdan so'ng viktorina ishlab, bilimingizni mustahkamlang.",
  },
  {
    icon: Trophy,
    title: "Amaliy topshiriqlar",
    description: "Real masalalarni yechib, amaliy ko'nikmalaringizni oshiring.",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 backdrop-blur-sm px-4 py-1.5 text-sm text-muted-foreground mb-6">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Bepul va interaktiv platforma</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              JavaScript ni{" "}
              <span className="text-primary">o&apos;rganing</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Interaktiv darslar, real vaqtda kod muharriri va amaliy topshiriqlar
              orqali JavaScript ni professional darajada o&apos;zlashtirishni boshlang.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" asChild className="w-full sm:w-auto text-base px-8 h-12">
                <Link href="/lessons">
                  Darslarni boshlash
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="w-full sm:w-auto text-base px-8 h-12">
                <Link href="/register">Hisob yaratish</Link>
              </Button>
            </div>

            {/* Code snippet preview */}
            <div className="mt-16 mx-auto max-w-lg">
              <div className="rounded-xl border bg-card shadow-lg overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/50">
                  <Terminal className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-mono">script.js</span>
                  <div className="ml-auto flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
                  </div>
                </div>
                <div className="p-4 text-left font-mono text-sm leading-relaxed">
                  <p>
                    <span className="text-primary">const</span>{" "}
                    <span className="text-foreground">salom</span>{" "}
                    <span className="text-muted-foreground">=</span>{" "}
                    <span className="text-green-600 dark:text-green-400">&quot;Salom, JavaScript!&quot;</span>
                    <span className="text-muted-foreground">;</span>
                  </p>
                  <p className="mt-1">
                    <span className="text-primary">console</span>
                    <span className="text-muted-foreground">.</span>
                    <span className="text-foreground">log</span>
                    <span className="text-muted-foreground">(</span>
                    <span className="text-foreground">salom</span>
                    <span className="text-muted-foreground">);</span>
                  </p>
                  <p className="mt-2 text-muted-foreground">
                    <span className="text-muted-foreground/60">{"// → "}</span>
                    Salom, JavaScript!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl lg:text-4xl">
                Nima uchun aynan bu platforma?
              </h2>
              <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
                Zamonaviy vositalar va interaktiv yondashuv orqali samarali o&apos;rganing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-xl border bg-card p-6 transition-colors hover:border-primary/50 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <feature.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{feature.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Hoziroq boshlang</h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Birinchi darsingiz bir necha daqiqadan boshlanadi.
            </p>
            <div className="mt-8">
              <Button size="lg" asChild className="text-base px-8 h-12">
                <Link href="/lessons">
                  Darslarni boshlash
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
