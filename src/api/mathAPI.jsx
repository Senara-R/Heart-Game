import { collection, getDocs } from "firebase/firestore";
import { db } from "../components/Firebase";

export const getQuestion = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "mathQuestions"));
    const questions = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        question: data.question?.replace(/^"+|"+$/g, "")
      };
    });
    return questions;
  } catch (error) {
    console.error("Error fetching math questions:", error);
    throw error;
  }
};