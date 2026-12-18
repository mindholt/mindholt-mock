import type { Metadata } from "next";
import { Editor } from "@/components/editor/Editor";
import { STYLE_PRESETS } from "@/engine/presets/styles";

export const metadata: Metadata = {
  title: { absolute: "MindHolt Mock — Architectural Screenshot & Device Mockup Studio" },
  description: `Edit screenshots in your browser with ${STYLE_PRESETS.length} styles, window and device frames, annotations, redaction, batch export and multi-screen layouts.`,
};

export default function Home() {
  return <Editor />;
}
