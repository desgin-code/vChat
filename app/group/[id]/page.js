"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Header from "../../components/auth/Header";
import Footer from "../../components/auth/Footer";
import api from "../../services/api";
import { FaUserPlus, FaTrash } from "react-icons/fa";

/* SHADCN */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const API_BASE_URL = 'https://api.vchat.ai.in'

export default function GroupInfo() {
  const params = useParams();
  const chatId = params.id;

  const [chat, setChat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);

  /* MODALS */
  const [removeModal, setRemoveModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  const [addModal, setAddModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [editModal, setEditModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newImage, setNewImage] = useState(null);

  const [exitModal, setExitModal] = useState(false);

  /* INIT */
  useEffect(() => {
    const userData = localStorage.getItem("user");

    if (!userData) {
      setLoading(false);
      return;
    }

    const parsedUser = JSON.parse(userData);
    setCurrentUserId(parsedUser._id);

    fetchChat();
  }, []);

  /* FETCH CHAT */
  const fetchChat = async () => {
    try {
      const { data } = await api.get(`/chats/${chatId}`);
      setChat(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* FETCH USERS FOR ADD */
  const fetchUsers = async () => {
    const { data } = await api.get("/contacts"); // adjust if needed
    setUsers(data.contacts);
  };

  /* ADMIN CHECK */
  const isAdmin = chat?.admin?._id === currentUserId;

  /* REMOVE MEMBER */
  const confirmRemove = async () => {
    try {
      await api.post(`/chats/${chatId}/remove-member`, {
        userId: selectedMember._id,
      });

      setRemoveModal(false);
      setSelectedMember(null);
      fetchChat();
    } catch (err) {
      console.error(err);
    }
  };

  /* ADD MEMBER */
  const toggleUser = (id) => {
    setSelectedUsers((prev) =>
      prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id]
    );
  };

  const handleAddMembers = async () => {
    try {
      await api.post(`/chats/${chatId}/add-members`, {
        userIds: selectedUsers,
      });

      setAddModal(false);
      setSelectedUsers([]);
      fetchChat();
    } catch (err) {
      console.error(err);
    }
  };

  /* EDIT GROUP */
const handleUpdateGroup = async () => {
  try {
    const formData = new FormData();

    // ✅ ALWAYS send name
    formData.append("name", newName || "");

    // ✅ only append file if exists
    if (newImage instanceof File) {
      formData.append("image", newImage);
    }

    const { data } = await api.put(`/chats/${chatId}`, formData);

    setChat(data);
    setEditModal(false);
  } catch (err) {
    console.error(err);
  }
};

    /* LEAVE GROUP */
    const handleLeaveGroup = async () => {
    try {
        setExitModal(false); // smoother UX
        await api.post(`/chats/${chatId}/leave`);
        window.location.href = "/chat";
    } catch (err) {
        console.error(err);
    }
    };

  /* LOADING */
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading Group Info...</p>
      </div>
    );
  }

  if (!chat) return null;

  console.log(chat)

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 xl:w-[400px] xl:m-auto">
      <Header title="Group Info" />

      <div className="flex-1 p-4">

        {/* HEADER */}
        <div className="bg-white p-6 rounded-lg text-center shadow">
          <img
            src={
                                        chat.groupImage
                                            ? `${API_BASE_URL}${chat.groupImage}`
                                            : "/img/v-logo.png"
                                    }
            className="w-24 h-24 rounded-full mx-auto mb-3"
          />

          <h2 className="text-xl font-semibold">
            {chat.name || "Group Chat"}
          </h2>

          <p className="text-gray-500 text-sm">
            {chat.participants?.length} members
          </p>

          {isAdmin && (
            <button
              onClick={() => setEditModal(true)}
              className="text-blue-500 mt-2"
            >
              Edit Group
            </button>
          )}
        </div>

        {/* MEMBERS */}
        <div className="bg-white mt-3 rounded-lg shadow">
          <div className="p-3 border-b font-medium">Members</div>

          {chat.participants.map((member) => {
            const isGroupAdmin =
              member._id === chat.admin?._id;
            const isSelf = member._id === currentUserId;

            return (
              <div
                key={member._id}
                className="flex justify-between px-4 py-3 border-b"
              >
                <div className="flex gap-3 items-center">
                  <img
                    src={
                                        member.profilePic
                                            ? `${API_BASE_URL}${member.profilePic}`
                                            : "/img/v-logo.png"
                                    }
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <p>
                      {member.displayName}
                      {isGroupAdmin && " (Admin)"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {member.phoneNumber}
                    </p>
                  </div>
                </div>

                {isAdmin && !isGroupAdmin && !isSelf && (
                  <button
                    onClick={() => {
                      setSelectedMember(member);
                      setRemoveModal(true);
                    }}
                    className="text-red-500"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* ADD MEMBER */}
        {isAdmin && (
          <button
            onClick={() => {
              fetchUsers();
              setAddModal(true);
            }}
            className="w-full bg-[#788e8c] text-white py-3 rounded-lg mt-3 flex justify-center gap-2"
          >
            <FaUserPlus /> Add Member
          </button>
        )}

        {
          !isAdmin && (

          <button
              onClick={() => setExitModal(true)}
              className="w-full mt-4 text-red-500 border py-3 rounded-lg"
              >
              Exit Group
          </button>
          )
        }

        
      </div>

      {/* REMOVE MODAL */}
      <Dialog open={removeModal} onOpenChange={setRemoveModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Member</DialogTitle>
          </DialogHeader>

          <p>
            Remove {selectedMember?.name} from group?
          </p>

          <button
            onClick={confirmRemove}
            className="bg-red-500 text-white py-2 mt-3 rounded"
          >
            Remove
          </button>
        </DialogContent>
      </Dialog>

      {/* ADD MODAL */}
      <Dialog open={addModal} onOpenChange={setAddModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Members</DialogTitle>
          </DialogHeader>

          <div className="max-h-60 overflow-y-auto">
            {users.map((u) => (
              <div
                key={u._id}
                onClick={() => toggleUser(u._id)}
                className={`p-2 cursor-pointer ${
                  selectedUsers.includes(u._id)
                    ? "bg-green-200"
                    : ""
                }`}
              >
                {u.name}
              </div>
            ))}
          </div>

          <button
            onClick={handleAddMembers}
            className="bg-[#788e8c] text-white py-2 mt-3 rounded w-full"
          >
            Add Selected
          </button>
        </DialogContent>
      </Dialog>

      {/* EDIT MODAL */}
      <Dialog open={editModal} onOpenChange={setEditModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
          </DialogHeader>

          <input
            type="text"
            defaultValue={chat.name}
            onChange={(e) => setNewName(e.target.value)}
            className="border p-2 w-full"
          />

          <input
            type="file"
            onChange={(e) => setNewImage(e.target.files[0])}
            className="border p-2 w-full"
          />

          <button
            onClick={handleUpdateGroup}
            className="bg-[#788e8c] text-white py-2 mt-3 rounded"
          >
            Save
          </button>
        </DialogContent>
      </Dialog>

      {/* EXIT MODAL */}
      <Dialog open={exitModal} onOpenChange={setExitModal}>
        <DialogContent className="sm:max-w-[350px]">
            <DialogHeader>
            <DialogTitle>Exit Group</DialogTitle>
            </DialogHeader>

            <p className="text-sm text-gray-500 mt-2">
            Are you sure you want to exit this group?
            </p>

            <div className="flex gap-2 mt-4">
            <button
                onClick={handleLeaveGroup}
                className="flex-1 bg-red-500 text-white py-2 rounded"
            >
                Exit
            </button>

            <button
                onClick={() => setExitModal(false)}
                className="flex-1 border py-2 rounded"
            >
                Cancel
            </button>
            </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}