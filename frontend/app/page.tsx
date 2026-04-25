import { BookOpen, MessageCircle, Smile } from "lucide-react";
import { Hero } from "@/components/hero";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: MessageCircle,
    title: "Grounded chat",
    body: "Every answer comes from the PDFs and links you provide. No fabrication.",
  },
  {
    icon: Smile,
    title: "Mood tracker",
    body: "Five-point check-ins with optional notes. Saved to a private bucket blob.",
  },
  {
    icon: BookOpen,
    title: "Journal",
    body: "Free-form entries. Re-read your week and notice patterns over time.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Hero />
      <section>
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="animate-fade-in">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <CardTitle>{title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>{body}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
