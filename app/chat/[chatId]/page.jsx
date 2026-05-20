'use client'
import React, { useState, useEffect, useRef, use } from 'react'
import ChatHeader from '../../components/auth/ChatHeader'
import ChatImagePreviewModal from '../../components/auth/ChatImagePreviewModal'
import MessageMenu from '../../components/auth/MessageMenu'
import { jwtDecode } from 'jwt-decode'
import { useChat } from '../../context/ChatContext'
import api from '../../services/api'
import { useSocket } from '../../context/SocketContext'
import { motion, AnimatePresence } from "framer-motion";
import { FiPaperclip, FiDownload } from "react-icons/fi";
import { FaBan } from 'react-icons/fa'

import { IoCheckmarkDoneOutline, IoCheckmarkOutline } from "react-icons/io5";

const API_BASE_URL = 'https://api.vchat.ai.in'

function Page({ params }) {
  const { chatId } = use(params)
  const chatBodyRef = useRef(null)
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const prevMessageCount = useRef(0);

  const socket = useSocket()
  const { currentChat } = useChat()

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [user, setUser] = useState(null)
  const [userId, setUserId] = useState(null)
  const [openModal, setOpenModal] = useState(false);
  const [originalMsg, setOriginalMsg] = useState('');

  const [previewImage, setPreviewImage] = useState(null);
  const [previewName, setPreviewName] = useState("");


  /* ---------------- USER ID ---------------- */
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    const decoded = jwtDecode(token)
    setUserId(decoded.id || decoded._id)
  }, [])

  /* ---------------- FETCH CHAT + MESSAGES ---------------- */
  useEffect(() => {
    if (!chatId || !userId) return

    const fetchChat = async () => {
      const res = await api.get(`/chats/${chatId}`)
      setUser(res.data)
    }


    const fetchMessages = async () => {
      const res = await api.get(`/messages/${chatId}`)
      const list = Array.isArray(res.data) ? res.data : res.data.data

      setMessages(
        list.map(msg => ({
          file: msg.file?.url ? msg.file : null,
          id: msg._id,
          text: msg.text,
          originalText: msg.senderText,
          language: msg.language,
          translatedTo: msg.translatedTo,
          sender: msg.sender._id,
          senderName: msg.sender?.name,
          type: msg.sender._id === userId ? 'sent' : 'received',
          time: msg.createdAt,
          isRead: msg.isRead,
          readAt: msg.readAt,
          isEdited: msg.isEdited,
          isDeleted: msg.isDeleted,
          isTranslated: msg.isTranslated,
          isDeletedByReceiver: msg.isDeletedByReceiver,
          isDeletedBySender: msg.isDeletedBySender,
          isDownloaded: msg.isDownloaded || false,
          isDownloading: false,
          downloadProgress: 0,

        }))
      )

    }

    fetchChat()
    fetchMessages()
  }, [chatId, userId])


  /* ---------------- SOCKET EVENTS ---------------- */
  useEffect(() => {
    if (!socket || !chatId) return


    const join = () => {
      socket.emit('joinChat', chatId)
      socket.emit('chat-opened', { chatId })
    }

    const onNewMessage = (msg) => {
      if (msg.chatId !== chatId) {
        return; // ❌ ignore messages from other chats
      }

      if (msg.file?.url && msg.sender == userId) {
        return;
      }
      
      setMessages(prev => {

        // ✅ 1. Already exists check
        if (prev.some(m => m.id === msg._id)) return prev;

        // ✅ 2. Find temp message (better match 🔥)
        const tempIndex = prev.findIndex(
          m =>
            m.uploading &&
            m.tempId && // 👈 MUST ADD TEMP ID
            m.tempId === msg.tempId // 👈 match from backend (best)
        );

        if (tempIndex !== -1) {
          const updated = [...prev];

          updated[tempIndex] = {
            ...updated[tempIndex], // 👈 preserve state

            id: msg._id,
            file: msg.file?.url ? msg.file : null,
            text: msg.displayText,
            originalText: msg.editedText || msg.originalText,
            language: msg.language,
            translatedTo: msg.translatedTo,
            isTranslated: msg.isTranslated,
            sender: msg.sender,
            type: msg.sender === userId ? 'sent' : 'received',
            time: msg.createdAt,
            isRead: msg.isRead,

            uploading: false,
            progress: 100,

            // 🔥 keep download state
            isDownloading: false,
            downloadProgress: 0,
            isDownloaded: msg.isDownloaded || false,
          };

          return updated;
        }


       

        // ✅ 3. Normal message add
        return [
          ...prev,
          {
            id: msg._id,
            file: msg.file?.url ? msg.file : null,
            text: msg.displayText,
            originalText: msg.editedText || msg.originalText,
            language: msg.language,
            translatedTo: msg.translatedTo,
            isTranslated: msg.isTranslated,
            sender: msg.sender,
            type: msg.sender === userId ? 'sent' : 'received',
            time: msg.createdAt,
            isRead: msg.isRead,

            // 🔥 defaults
            uploading: false,
            isDownloading: false,
            downloadProgress: 0,
            isDownloaded: msg.isDownloaded || false,
          },
        ];

       
      });

        socket.emit('chat-opened', { chatId });




    };

    const onMessagesRead = ({ readAt }) => {

      setMessages(prev =>
        prev.map(m =>
          m.type === 'sent' ? { ...m, isRead: true, readAt } : m
        )
      )
    }

    const onMessageEdited = ({ messageId, editedText, originalText, isEdited }) => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId
            ? {
              ...msg,
              text: editedText,
              originalText: originalText,
              isEdited: true,
            }
            : msg
        )
      );
    };

    const onMessageDeleted = ({ messageId, isDeleted, text }) => {
      setMessages(prev =>
        prev.map(msg => {
          const id = (msg.id || msg._id)?.toString();

          if (id !== messageId.toString()) return msg;

          return {
            ...msg,
            isDeleted: isDeleted ?? true,
            text: text ?? "This message was deleted",
          };
        })
      );
    };

    // ✅ attach listeners
    socket.on('newMessage', onNewMessage)
    socket.on('messages-read', onMessagesRead)
    socket.on('messageEdited', onMessageEdited);
    socket.on('messageDeleted', onMessageDeleted);


    // ✅ join now if already connected
    if (socket.connected) {
      join()
    }

    // ✅ rejoin on reconnect
    socket.on('connect', join)

    return () => {
      socket.emit('leaveChat', chatId)
      socket.off('connect', join)
      socket.off('newMessage', onNewMessage)
      socket.off('messages-read', onMessagesRead)
      socket.off('messageEdited', onMessageEdited);
      socket.off('messageDeleted', onMessageDeleted);
    }
  }, [socket, chatId, userId])


  /* ---------------- AUTO SCROLL ---------------- */

  const scrollToBottom = () => {
    if (!chatBodyRef.current) return;

    chatBodyRef.current.scrollTop =
      chatBodyRef.current.scrollHeight;
  };

  const initialScrollDone = useRef(false);

  useEffect(() => {
    if (!chatBodyRef.current) return;

    if (!initialScrollDone.current && messages.length > 0) {
      // 🔥 run multiple times to ensure bottom
      scrollToBottom();

      setTimeout(scrollToBottom, 100);
      setTimeout(scrollToBottom, 300);
      setTimeout(scrollToBottom, 500);

      initialScrollDone.current = true;
    }
  }, [messages]);


  useEffect(() => {
    if (!chatBodyRef.current) return;

    // ✅ only when new message added
    if (messages.length > prevMessageCount.current) {
      chatBodyRef.current.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }

    prevMessageCount.current = messages.length;
  }, [messages]);






  /* ---------------- TEXTAREA ONCHANGE  ---------------- */
  const handleChange = (e) => {
    setMessage(e.target.value);

    const textarea = e.target;
    textarea.style.height = "auto";

    const maxHeight = 120;

    if (textarea.scrollHeight > maxHeight) {
      textarea.style.height = maxHeight + "px";
      textarea.style.overflowY = "auto";
    } else {
      textarea.style.height = textarea.scrollHeight + "px";
      textarea.style.overflowY = "hidden";
    }
  };


  /* ---------------- SEND MESSAGE ---------------- */
  const handleSend = () => {
    if (!message.trim()) return;

    if (!socket) {
      return;
    }

    if (!socket.connected) {
      socket.once("connect", () => {
        socket.emit("sendMessage", { chatId, text: message });
      });
      return;
    }

    socket.emit("sendMessage", { chatId, text: message }, (ack) => {
      if (!ack?.ok) {
        console.error("Message not delivered", ack);
      }
    });

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setMessage("");
  };


  /* ---------------- SEND FILE ---------------- */
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const tempId = Date.now();

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("chatId", chatId);

      // ✅ Step 1: show preview + initial progress
      setMessages(prev => [
        ...prev,
        {
          id: tempId,
          file: { url: URL.createObjectURL(file) },
          sender: userId,
          type: "sent",
          status: "sending",
          uploading: true,
          progress: 0,
          time: new Date(),
        },
      ]);

      // ✅ Step 2: upload with progress
      const res = await api.post("/messages/upload", formData, {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          // 🔥 update progress in UI
          setMessages(prev =>
            prev.map(msg =>
              msg.id === tempId
                ? { ...msg, progress: percent }
                : msg
            )
          );
        },
      });

      const msg = res.data;

      // ✅ Step 3: replace temp message
      setMessages(prev =>
        prev.map(m =>
          m.id === tempId
            ? {
              id: msg._id,
              file: msg.file,
              sender: userId,
              type: "sent",
              status: "sent",
              uploading: false,
              progress: 100,
              time: msg.createdAt,
            }
            : m
        )
      );

    } catch (error) {
      console.error("Upload failed", error);
    }
  };

  const handleDownload = async (msg) => {
    try {
      // ✅ start downloading
      setMessages(prev =>
        prev.map(m =>
          m.id === msg.id
            ? { ...m, isDownloading: true, downloadProgress: 0 }
            : m
        )
      );

      // 🔥 fake progress animation
      let progress = 0;

      const interval = setInterval(() => {
        progress += 10;

        setMessages(prev =>
          prev.map(m =>
            m.id === msg.id
              ? { ...m, downloadProgress: progress }
              : m
          )
        );

        if (progress >= 90) clearInterval(interval); // stop at 90%
      }, 200);

      // ✅ actual download trigger
      const link = document.createElement("a");
      link.href = API_BASE_URL + msg.file.url;
      link.download = msg.file.name;
      link.click();

      // ✅ backend update
      await api.patch(`/messages/${msg.id}/download`);

      // ✅ finish progress
      setMessages(prev =>
        prev.map(m =>
          m.id === msg.id
            ? {
              ...m,
              downloadProgress: 100,
              isDownloading: false,
              isDownloaded: true,
            }
            : m
        )
      );

    } catch (err) {
      console.error(err);

      setMessages(prev =>
        prev.map(m =>
          m.id === msg.id
            ? { ...m, isDownloading: false, downloadProgress: 0 }
            : m
        )
      );
    }
  };

  console.log(messages)

 

  /* ---------------- UI ---------------- */
  return (
    <div className="flex flex-col bg-gray-100 xl:w-[400px] xl:m-auto h-screen">
      <ChatHeader
        chat={{
          name: user?.isGroup
          ? user?.name || "Group Chat"
          : currentChat?.name || user?.displayName || user?.phoneNumber || "Chat",
          avatar: user?.avatar
            ? `${API_BASE_URL}${user.avatar}`
            : '/img/v-logo.png',
          userId: user?.isGroup ? user?._id : user?.participantId,
          contactId: user?.contactId,
          isBlocked: user?.isBlocked,
          isGroup: user?.isGroup

        }}
      />

      <div ref={chatBodyRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.reduce((acc, msg, index) => {
          const msgDate = new Date(msg.time).toDateString()
          const prevDate =
            index > 0
              ? new Date(messages[index - 1].time).toDateString()
              : null

          if (index === 0 || msgDate !== prevDate) {
            acc.push(
              <div key={`date-${msgDate}`} className="flex justify-center my-2">
                <span className="bg-gray-300 text-gray-700 text-sm px-2 py-1 rounded-full">
                  {msgDate === new Date().toDateString()
                    ? 'Today'
                    : msgDate ===
                      new Date(Date.now() - 86400000).toDateString()
                      ? 'Yesterday'
                      : msgDate}
                </span>
              </div>
            )
          }

          acc.push(
            <div
              key={msg.id}
              className={`wrap-anywhere flex ${msg.type === 'sent' ? 'justify-end ' : 'justify-start '
                }`}
            >
              <div
                className={`max-w-[75%] relative ${msg.file ? 'px-4 py-2 rounded-lg shadow' : 'px-4 py-2 rounded-lg shadow'} ${msg.type === 'sent'
                  ? 'bg-[#657876] text-white'
                  : 'bg-white text-gray-800'
                  }`}
              >
                {user.isGroup && msg.type === "received" && (
                  <small>{msg?.senderName}</small>
                )}
                {msg.file ? (


                  <div className="flex flex-col items-start">
                    
                    {msg.isDeleted  ? (
                      
                        
                          <>
                            <p className={`me-2 flex items-center gap-2 ${
                      msg.isDeleted ? "italic text-sm text-gray-400" : ""
                    }`}>
                              {msg.type === "sent"
                              ? "You deleted this message"
                              : "Sender deleted this message"}
                            <FaBan className="text-gray-400" />
                            </p>
                          </>
                      
                    ) : (
                      <>
                        {msg.file.mimeType?.startsWith("image") ? (
                          <div className="relative inline-block">
                            <img
                              src={msg.uploading ? msg.file.url : API_BASE_URL + msg.file.url}
                              className={`rounded-lg max-h-60 ${msg.uploading ? "opacity-60" : ""}`}
                              alt={msg.file.name}
                              onClick={() => {
                                setPreviewImage(API_BASE_URL + msg.file.url);
                                setPreviewName(msg.file.name);
                              }}
                            />

                            {msg.uploading && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-lg">
                                <span className="text-white text-sm mb-1">
                                  {msg.progress}%
                                </span>
                                <div className="w-20 h-1 bg-gray-300 rounded">
                                  <div
                                    className="h-1 bg-green-400 rounded"
                                    style={{
                                      width: `${msg.progress}%`,
                                      transition: "width 0.3s ease",
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            <div className="absolute bottom-2 right-2">
                              {msg.isDownloading && (
                                <div className="absolute inset-0 flex flex-col justify-end bg-black/30 p-2 rounded-lg">
                                  <div className="w-full h-1 bg-gray-300 rounded">
                                    <div
                                      className="h-1 bg-blue-400 rounded"
                                      style={{ width: `${msg.downloadProgress}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              {msg.type === "received" &&
                                !msg.uploading &&
                                !msg.isDownloaded &&
                                !msg.isDownloading && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDownload(msg);
                                    }}
                                    className="bg-white p-2 rounded-full shadow hover:bg-gray-200 transition"
                                  >
                                    <FiDownload className="text-gray-700 w-5 h-5" />
                                  </button>
                                )}
                            </div>
                          </div>
                        ) : msg.file.mimeType?.startsWith("video") ? (
                          <div className="relative inline-block">
                            <video
                              src={API_BASE_URL + msg.file.url}
                              controls
                              className="rounded-lg max-h-60"
                            />

                            {msg.uploading && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-lg">
                                <span className="text-white text-sm mb-1">
                                  {msg.progress}%
                                </span>
                                <div className="w-20 h-1 bg-gray-300 rounded">
                                  <div
                                    className="h-1 bg-green-400 rounded"
                                    style={{
                                      width: `${msg.progress}%`,
                                      transition: "width 0.3s ease",
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            <div className="absolute bottom-2 right-2">
                              {msg.isDownloading && (
                                <div className="absolute inset-0 flex flex-col justify-end bg-black/30 p-2 rounded-lg">
                                  <div className="w-full h-1 bg-gray-300 rounded">
                                    <div
                                      className="h-1 bg-blue-400 rounded"
                                      style={{ width: `${msg.downloadProgress}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              {msg.type === "received" &&
                                !msg.uploading &&
                                !msg.isDownloaded &&
                                !msg.isDownloading && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDownload(msg);
                                    }}
                                    className="bg-white p-2 rounded-full shadow hover:bg-gray-200 transition"
                                  >
                                    <FiDownload className="text-gray-700 w-5 h-5" />
                                  </button>
                                )}
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`flex items-center rounded-lg p-2 shadow max-w-xs ${msg.type === "sent" ? "" : "bg-gray-100"
                              }`}
                          >
                            <div
                              className={`flex-1 ${msg.type === "sent" ? "text-white" : "text-gray-800"
                                }`}
                            >
                              {msg.file.name}
                            </div>

                            {msg.type === "received" && (
                              <a
                                href={API_BASE_URL + msg.file.url}
                                download={msg.file.name}
                                className="ml-2 bg-white rounded-full p-2 shadow hover:bg-gray-200 transition"
                              >
                                <FiDownload className="text-gray-700 w-5 h-5" />
                              </a>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>






                ) : (


                  <p
                    className={`me-2 flex items-center gap-2 ${
                      msg.isDeleted ? "italic text-sm text-gray-400" : "text-xl"
                    }`}
                  >
                    {msg.isDeleted ? (
                      <>
                        {msg.type === "sent"
                          ? "You deleted this message"
                          : "This message was deleted"}
                        <FaBan className="text-gray-400" />
                      </>
                    ) : (
                      !msg.isBlockedContact &&
                      (msg.type === "sent" ? msg.originalText : msg.text)
                    )}
                  </p>



                )}

                {
                  (

                    (!msg.isDeletedBySender && !msg.isDeletedByReceiver)
                    || (msg.isDeletedByReceiver && msg.type === "sent")
                  )
                  && (
                    <MessageMenu message={msg} />
                  )
                }


                <span className=" text-sm flex justify-end items-center text-gray-400 text-right mt-1">
                  {msg.isEdited && !msg.isDeleted && (<>
                    <small className={`text-xs me-1  ${msg.type === "sent" ? 'text-white' : 'text-gray-500'}`}>
                      Edited
                    </small>
                  </>)}


                  <div className={`flex justify-end items-center  text-right ${msg.type === 'sent' ? 'text-white' : ''} text-sm mt-1`}>
                    {new Date(msg.time).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {msg.type === 'sent' && (
                      <span className="ml-1 text-white text-sm">
                        {msg.isRead ? <span><IoCheckmarkDoneOutline className='text-[16px]' /> </span> : <span> <IoCheckmarkOutline className='text-[16px]' /> </span>}
                      </span>
                    )}
                  </div>

                  {(msg.type === 'received' && !msg.isDeleted && msg.isTranslated) && (
                    <span>
                      <small
                        className="text-xs ml-1 text-black cursor-pointer hover:text-blue-600"
                        onClick={() => {
                          if (msg.type === 'received' && msg.isTranslated) {
                            setOriginalMsg(msg.originalText);
                            setOpenModal(true);
                          }
                        }}
                      >
                        
                          Translated - See Original
                          
                      </small>
                    </span>
                  )}


                </span>

              </div>


            </div>
          )

          return acc
        }, [])}


        <ChatImagePreviewModal
          image={previewImage}
          fileName={previewName}
          onClose={() => setPreviewImage(null)}
        />


      </div>

      <div className="flex items-center p-3 bg-white shadow-xl sticky bottom-0 w-full">

        {/* Attachment Button */}
        <button
          onClick={() => fileInputRef.current.click()}
          className="text-gray-600 text-xl mr-2"
        >
          <FiPaperclip />
        </button>

        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileUpload}
          accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx"
        />

        {/* Message Input */}
        <textarea
          ref={textareaRef}
          value={message}
          rows={1}
          placeholder="Type a message"
          className="flex-1 border rounded-xl px-4 py-2 mr-3 resize-none focus:outline-none"
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          className="bg-[#657876] text-white p-3 rounded-full"
        >
          ➤
        </button>

      </div>

      <AnimatePresence>
        {openModal && (
          <div
            className="fixed inset-0 flex items-center justify-center bg-black/50"
            onClick={() => setOpenModal(false)}
          >
            <motion.div
              initial={{ scale: 0.3, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.3, opacity: 0, y: -20 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="bg-white p-4 rounded-lg w-[300px] shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-bold mb-2">Original Message</h2>
              <p>{originalMsg}</p>

              <button
                className="mt-3 px-3 py-1 bg-gray-200 rounded"
                onClick={() => setOpenModal(false)}
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>






  )
}

export default Page
