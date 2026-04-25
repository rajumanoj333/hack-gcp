import { ChatWindow } from "@/components/chat-window";

export default function ChatPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Chat</h1>
        <p className="text-sm text-muted-fg">
          Answers come only from sources added to MindWell.
        </p>
      </div>
      <ChatWindow />
    </div>
  );
}
