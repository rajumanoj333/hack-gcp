"use client";
import Script from "next/script";

const AGENT_ID = "agent_2501kh8rjjt9ee8s993ype4pxyxr";
const BRANCH_ID = "agtbrch_3401kh8rjkdwedq8xe6vdnksft37";

export const ELEVENLABS_TALK_URL = `https://elevenlabs.io/app/talk-to?agent_id=${AGENT_ID}&branch_id=${BRANCH_ID}`;

export function VoiceWidget({ inline = false }: { inline?: boolean }) {
  return (
    <>
      <Script
        src="https://elevenlabs.io/convai-widget/index.js"
        strategy="afterInteractive"
        async
      />
      <div className={inline ? "" : "fixed bottom-4 right-4 z-50"}>
        <elevenlabs-convai agent-id={AGENT_ID} branch-id={BRANCH_ID} />
      </div>
    </>
  );
}
