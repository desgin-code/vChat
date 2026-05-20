"use client";
import { useState, useRef, useEffect } from "react";
import { FaCheck } from "react-icons/fa";
import { useSocket } from "@/app/context/SocketContext";

export default function MessageEdit({ message, onClose }) {
  const [editText, setEditText] = useState(message.originalText || "");
  const textareaRef = useRef(null);
  const socket = useSocket();

  /* ---------------- SAVE EDIT ---------------- */
  const handleSave = () => {
    if (!editText.trim()) return;

    if (!socket) {
      console.log("❌ Socket not available");
      return;
    }

    // 🔥 Emit edit event
    socket.emit("editMessage", {
      messageId: message.id,
      newText: editText,
    });

    onClose();
  };

  /* ---------------- AUTO FOCUS ---------------- */
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = textarea.value.length;
    }
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl p-4 w-96 shadow-lg relative flex flex-col">

        {/* CLOSE BUTTON */}
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 font-bold text-lg"
          onClick={onClose}
        >
          ✕
        </button>

        <h3 className="text-lg text-black font-semibold mb-4">
          Edit Message
        </h3>

        <div className="flex items-center space-x-2">
          <textarea
            ref={textareaRef}
            className="flex-1 border text-black rounded-xl px-4 py-2 mr-3 resize-none focus:outline-none"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={2}
            placeholder="Edit your message..."
          />

          <button
            className="flex items-center justify-center p-3 bg-[#657876] text-white rounded-full hover:bg-[#657576] transition duration-200"
            onClick={handleSave}
          >
            <FaCheck />
          </button>
        </div>
      </div>
    </div>
  );
}