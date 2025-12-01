// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAoFX7FomcioJqp3eMKOrxZcHXkJefK-KQ",
  authDomain: "jobportal-dbddf.firebaseapp.com",
  projectId: "jobportal-dbddf",
  storageBucket: "jobportal-dbddf.firebasestorage.app",
  messagingSenderId: "766585644080",
  appId: "1:766585644080:web:a3ddb6d1025d033cbff9f5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export default app; // Exporting app for use in other modules
export const db = getFirestore(app); // Exporting Firestore database instance

