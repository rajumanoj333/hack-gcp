import { ExternalLink, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ELEVENLABS_TALK_URL } from "@/components/voice-widget";

export default function VoicePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Voice</h1>
        <p className="text-sm text-muted-fg">
          Hands-free chat with the MindWell voice agent. Powered by ElevenLabs.
        </p>
      </div>

      <Card className="animate-fade-in">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-accent">
              <Mic className="h-4 w-4" />
            </span>
            <CardTitle>Talk to MindWell</CardTitle>
          </div>
          <CardDescription>
            Tap the floating widget in the bottom-right to start a voice session. Allow microphone
            access when prompted. Speak naturally — the agent will reply out loud.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-fg">
            <li>Click the orb in the bottom-right corner.</li>
            <li>Grant microphone permission.</li>
            <li>Speak. The agent transcribes, replies, and speaks back.</li>
            <li>Press the stop button to end the session.</li>
          </ol>
          <div className="pt-2">
            <Button asChild variant="outline">
              <a href={ELEVENLABS_TALK_URL} target="_blank" rel="noreferrer">
                Open in ElevenLabs <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle>Privacy</CardTitle>
          <CardDescription>
            Voice conversations stream directly to ElevenLabs. They are NOT stored on the MindWell
            backend or in your local mood/journal files.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
