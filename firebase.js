import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD-IeZ-dPGts3H4RoMbruYgOCIGlfDs7ow",
  authDomain: "niranjan-sansthan-eknathwadi.firebaseapp.com",
  projectId: "niranjan-sansthan-eknathwadi",
  storageBucket: "niranjan-sansthan-eknathwadi.firebasestorage.app",
  messagingSenderId: "697437129753",
  appId: "1:697437129753:web:ebb6ffd66beb81ffceee88",
  measurementId: "G-3WPV58KC9V"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);