import { MoodTracker } from "@/components/mood-tracker";

export default function MoodPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mood</h1>
        <p className="text-sm text-muted-fg">A daily check-in. Small habits compound.</p>
      </div>
      <MoodTracker />
    </div>
  );
}
