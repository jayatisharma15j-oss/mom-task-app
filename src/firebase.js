import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBj0XGPTnnUBN1AZMlwBQ8icNv4ap8HuQs",
  authDomain: "mom-tasks-app-c9504.firebaseapp.com",
  projectId: "mom-tasks-app-c9504",
  storageBucket: "mom-tasks-app-c9504.firebasestorage.app",
  messagingSenderId: "366032274702",
  appId: "1:366032274702:web:22c7c9c9f0807d87c1c35f"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);