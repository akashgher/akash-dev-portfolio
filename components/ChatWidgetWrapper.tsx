"use client";

import dynamic from "next/dynamic";

const ChatWidget = dynamic(
  () => import("./chat-widget").then((mod) => mod.ChatWidget),
  {
    ssr: false,
    loading: () => null, // Suppress rendering during SSR/hydration
  }
);

export function ChatWidgetWrapper() {
  return <ChatWidget />;
}
