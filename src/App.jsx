import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { db } from "./firebase";
import Confetti from "react-confetti";
import { FaMicrophone } from "react-icons/fa";

import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

export default function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);

  const [role, setRole] = useState("");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const [showConfetti, setShowConfetti] = useState(false);

  const [notificationPermission, setNotificationPermission] =
    useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);

  // TASKS
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "tasks"),
      (snapshot) => {
        const filteredTasks = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((task) => {
            if (!task.completed) return true;

            const threeHours = 3 * 60 * 60 * 1000;

            return (
              Date.now() - task.completedAt < threeHours
            );
          });

        setTasks(filteredTasks);
      }
    );

    return () => unsubscribe();
  }, []);

  // MESSAGES
  useEffect(() => {
    const q = query(
      collection(db, "messages"),
      orderBy("createdAt")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });

    return () => unsubscribe();
  }, []);

  // NOTIFICATIONS
  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          setNotificationPermission(true);
        }
      });
    }
  }, []);

  // ADD TASK
  async function addTask() {
    if (!task) return;

    await addDoc(collection(db, "tasks"), {
      text: task,
      completed: false,
    });

    if (notificationPermission) {
      new Notification("💖 New task added!", {
        body: task,
      });
    }

    setTask("");
  }

  // TOGGLE TASK
  async function toggleTask(id, completed) {
    await updateDoc(doc(db, "tasks", id), {
      completed: !completed,
      completedAt: !completed ? Date.now() : null,
    });

    if (!completed) {
      setShowConfetti(true);

      setTimeout(() => {
        setShowConfetti(false);
      }, 3000);
    }
  }

  // SEND TEXT MESSAGE
  async function sendMessage() {
    if (!message) return;

    await addDoc(collection(db, "messages"), {
      text: message,
      sender: role,
      createdAt: serverTimestamp(),
      expiresAt:
        Date.now() + 24 * 60 * 60 * 1000,
    });

    setMessage("");
  }

  // DELETE MESSAGE
  async function deleteMessage(id) {
    await deleteDoc(doc(db, "messages", id));
  }

  // START RECORDING
  async function startRecording() {
    const stream =
      await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

    const recorder = new MediaRecorder(stream);

    setMediaRecorder(recorder);

    recorder.ondataavailable = (e) => {
      setAudioChunks((prev) => [...prev, e.data]);
    };

    recorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, {
        type: "audio/webm",
      });

      const audioUrl =
        URL.createObjectURL(audioBlob);

      await addDoc(collection(db, "messages"), {
        sender:
          role === "Mom" ? "Mumma" : "Laddu",
        audio: audioUrl,
        createdAt: serverTimestamp(),
      });

      setAudioChunks([]);
    };

    recorder.start();
    setIsRecording(true);
  }

  // STOP RECORDING
  function stopRecording() {
    mediaRecorder.stop();
    setIsRecording(false);
  }

  // LOGIN SCREEN
  if (!role) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-200 to-rose-100 flex items-center justify-center p-6">
        <div className="bg-white/70 backdrop-blur-lg p-10 rounded-[30px] shadow-2xl w-full max-w-md text-center">

          <h1 className="text-5xl font-bold text-pink-500 mb-4">
            Mumma’s Space 💖
          </h1>

          <p className="text-gray-500 mb-8">
            Choose who you are ✨
          </p>

          <div className="flex flex-col gap-4">

            <button
              onClick={() => setRole("Mom")}
              className="bg-pink-500 hover:bg-pink-600 text-white p-4 rounded-2xl text-xl"
            >
              👩 Mumma
            </button>

            <button
              onClick={() => setRole("Daughter")}
              className="bg-rose-400 hover:bg-rose-500 text-white p-4 rounded-2xl text-xl"
            >
              👧 Laddu
            </button>

          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {showConfetti && <Confetti />}

      {/* HEARTS */}
      <div className="hearts">
        <div
          className="heart"
          style={{
            left: "10%",
            animationDelay: "0s",
          }}
        >
          💖
        </div>

        <div
          className="heart"
          style={{
            left: "30%",
            animationDelay: "2s",
          }}
        >
          💗
        </div>

        <div
          className="heart"
          style={{
            left: "50%",
            animationDelay: "4s",
          }}
        >
          💕
        </div>

        <div
          className="heart"
          style={{
            left: "70%",
            animationDelay: "1s",
          }}
        >
          💞
        </div>

        <div
          className="heart"
          style={{
            left: "90%",
            animationDelay: "3s",
          }}
        >
          💓
        </div>
      </div>

      {/* MAIN APP */}
      <div className="min-h-screen overflow-y-auto bg-gradient-to-b from-pink-200 via-pink-100 to-rose-100 flex justify-center items-center p-2">

        <div className="bg-white/70 backdrop-blur-xl border border-white/40 w-full max-w-sm h-[95vh] rounded-[40px] shadow-2xl p-5 overflow-y-auto">

          <h1 className="text-4xl font-bold text-center text-pink-500 mb-2">
            {role === "Mom"
              ? "My Tasks 💖"
              : "Mumma’s Orders 💖"}
          </h1>

          <p className="text-center text-gray-500 mb-8">
            {role === "Mom"
              ? "Things waiting for me ✨"
              : "because mums deserve everything ✨"}
          </p>

          {/* TASK INPUT */}
          <div className="flex gap-3 mb-8">

            <input
              value={task}
              onChange={(e) =>
                setTask(e.target.value)
              }
              placeholder={
                role === "Mom"
                  ? "Add something I need 🌸"
                  : "Add a task for mumma 📝"
              }
              className="flex-1 border-2 border-pink-200 p-4 rounded-2xl outline-none focus:border-pink-400 text-lg"
            />

            <button
              onClick={addTask}
              className="bg-pink-500 hover:bg-pink-600 transition text-white px-6 rounded-2xl text-2xl"
            >
              +
            </button>

          </div>

          {/* TASKS */}
          <div className="space-y-4">

            {tasks.length === 0 && (
              <p className="text-center text-pink-400">
                No tasks yet 💕
              </p>
            )}

            {tasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{
                  opacity: 0,
                  y: 20,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.3,
                }}
                className="bg-white/40 backdrop-blur-md border border-white/30 p-5 rounded-2xl flex justify-between items-center shadow-lg"
              >

                <p
                  className={
                    task.completed
                      ? "line-through text-gray-400 text-lg"
                      : "text-gray-800 text-lg font-medium"
                  }
                >
                  {task.text}
                </p>

                <button
                  onClick={() =>
                    toggleTask(
                      task.id,
                      task.completed
                    )
                  }
                  className={
                    task.completed
                      ? "bg-green-100 text-green-700 px-4 py-2 rounded-xl"
                      : "bg-pink-200 text-pink-700 px-4 py-2 rounded-xl"
                  }
                >
                  {task.completed
                    ? "Done 💖"
                    : "Pending"}
                </button>

              </motion.div>
            ))}
          </div>

          {/* MESSAGES */}
          <div className="mt-10">

            <h2 className="text-2xl font-bold text-pink-500 mb-4 text-center">
              Little Messages 💌
            </h2>

            <div className="flex gap-3 mb-4">

              <input
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                placeholder="Write a sweet message 🥹"
                className="flex-1 border-2 border-pink-200 p-4 rounded-2xl outline-none focus:border-pink-400"
              />

              <button
                onClick={sendMessage}
                className="bg-pink-500 hover:bg-pink-600 text-white px-5 rounded-2xl"
              >
                Send
              </button>

              <button
                onClick={
                  isRecording
                    ? stopRecording
                    : startRecording
                }
                className={`p-4 rounded-2xl text-white text-xl ${
                  isRecording
                    ? "bg-red-400 hover:bg-red-500"
                    : "bg-pink-400 hover:bg-pink-500"
                }`}
              >
                <FaMicrophone />
              </button>

            </div>

            <div className="space-y-3">

              {messages.length === 0 && (
                <p className="text-center text-pink-400">
                  No messages yet 🥹
                </p>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className="bg-white/40 backdrop-blur-md text-pink-800 p-4 rounded-2xl flex justify-between items-start border border-white/30 shadow-lg"
                >

                  <div>

                    <p className="font-bold mb-1 text-pink-700">
                      {msg.sender === "Mom"
                        ? "Mumma"
                        : "Laddu"}
                    </p>

                    {msg.text && (
                      <p>{msg.text}</p>
                    )}

                    {msg.audio && (
                      <audio
                        controls
                        className="mt-2 w-full"
                      >
                        <source
                          src={msg.audio}
                          type="audio/webm"
                        />
                      </audio>
                    )}

                  </div>

                  <button
                    onClick={() =>
                      deleteMessage(msg.id)
                    }
                    className="text-pink-500 hover:text-red-500 text-xl"
                  >
                    🗑
                  </button>

                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}