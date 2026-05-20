"use client";
import { useState, useRef, useEffect } from "react";
import { FaEllipsisV, FaPen, FaTrash } from "react-icons/fa";
import MessageEdit from "./MessageEdit";
import { useSocket } from "@/app/context/SocketContext";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function MessageMenu({ message }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const menuRef = useRef(null);
  const socket = useSocket();

  /* ---------------- CLICK OUTSIDE ---------------- */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---------------- EDIT ---------------- */
  const handleEditClick = () => {
    setMenuOpen(false);
    setEditModalOpen(true);
  };

  const handleCloseEdit = () => {
    setEditModalOpen(false);
  };

  /* ---------------- EDIT LIMIT (10 MIN) ---------------- */
  const canEdit = () => {
    const messageTime = new Date(message.time);
    const now = new Date();
    const diffMinutes = (now - messageTime) / 1000 / 60;
    return diffMinutes <= 10;
  };

  /* ---------------- OPEN DELETE MODAL ---------------- */
  const handleDeleteClick = () => {
    setMenuOpen(false);
    setDeleteModalOpen(true);
  };

  /* ---------------- DELETE ACTION ---------------- */
  const handleDelete = (deleteForEveryone) => {
    if (!socket) return;

    socket.emit("deleteMessage", {
      messageId: message.id,
      deleteForEveryone,
    });

    setDeleteModalOpen(false);
  };

  return (
    <div
      ref={menuRef}
      className={`absolute top-1 ${
        message.type === "sent" ? "right-[-2px]" : "right-[-2px]"
      }`}
    >
      {/* MENU BUTTON */}
      <button
        className="p-1 rounded-full hover:bg-gray-500/20 cursor-pointer"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <FaEllipsisV
          className={`w-4 h-4 ${
            message.type === "received" ? "text-grey" : "text-white"
          }`}
        />
      </button>

      {/* DROPDOWN MENU */}
      {menuOpen && (
        <div
          className={`absolute mt-2 w-48 bg-white text-gray-800 rounded-md shadow-lg z-10 ${
            message.type === "sent" ? "right-0" : ""
          }`}
        >
          {/* DELETE */}
          <button
            className="flex items-center w-full px-3 py-2 hover:bg-gray-100"
            onClick={handleDeleteClick}
          >
            <FaTrash className="mr-2" /> Delete
          </button>

          {/* EDIT */}
          {canEdit() && message.type === "sent" && !message.file && (
            <button
              className="flex items-center w-full px-3 py-2 hover:bg-gray-100"
              onClick={handleEditClick}
            >
              <FaPen className="mr-2" /> Edit
            </button>
          )}
        </div>
      )}

      {/* ---------------- DELETE MODAL ---------------- */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-[350px]">
          <DialogHeader>
            <DialogTitle>Delete message?</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-2 mt-4">
            {/* DELETE FOR ME */}
            <button
              className="w-full bg-gray-100 hover:bg-gray-200 py-2 rounded"
              onClick={() => handleDelete(false)}
            >
              Delete for me
            </button>

            {/* DELETE FOR EVERYONE (only if sender) */}
            {message.type === "sent" && (
              <button
                className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded"
                onClick={() => handleDelete(true)}
              >
                Delete for everyone
              </button>
            )}

            {/* CANCEL */}
            <button
              className="w-full py-2 rounded border"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* EDIT MODAL */}
      {editModalOpen && (
        <MessageEdit message={message} onClose={handleCloseEdit} />
      )}
    </div>
  );
}