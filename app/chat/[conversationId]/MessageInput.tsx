"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";


type MessageInputProps = {
  conversationId: Id<"conversations">;
  convexUserId: Id<"users">;
};

export default function MessageInput({
  conversationId,
  convexUserId,
}: MessageInputProps) {
  const [text, setText] = useState("");

  const sendMessage = useMutation(
    api.messages.sendMessage
  );

  const handleSend = async (
    e?: React.FormEvent
  ) => {
    e?.preventDefault();

    const trimmed = text.trim();
    if (!trimmed) return;

    await sendMessage({
      conversationId,
      senderId: convexUserId,
      text: trimmed,
    });

    setText("");
  };

  return (
    <form
      onSubmit={handleSend}
      className="h-16 border-t bg-white px-4 flex items-center gap-3"
    >
      <input
        value={text}
        onChange={(e) =>
          setText(e.target.value)
        }
        placeholder="Type a message..."
        className="
          flex-1
          h-10
          rounded-full
          border
          px-4
          text-sm
          bg-white
          text-gray-900
          placeholder:text-gray-400
          outline-none
          focus:ring-2
          focus:ring-purple-500/30
          focus:border-purple-500
        "
      />

      <button
        type="submit"
        className="
          px-5
          h-10
          rounded-full
          bg-purple-600
          text-white
          font-medium
          hover:bg-purple-700
          active:scale-95
          transition
        "
      >
        Send
      </button>
    </form>
  );
}