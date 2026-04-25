import { Journal } from "@/components/journal";

export default function JournalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Journal</h1>
        <p className="text-sm text-muted-fg">Write it down. Come back anytime.</p>
      </div>
      <Journal />
    </div>
  );
}
