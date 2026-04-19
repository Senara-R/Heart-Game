import React, { useState } from "react";

const ProblemDisplay = ({ questionData, onCorrect, onWrong }) => {
  const [userAnswer, setUserAnswer] = useState("");

  if (!questionData) return null;

  const handleSubmit = () => {
    if (userAnswer.trim() === questionData.solution.toString()) {
      onCorrect();
      setUserAnswer("");
    } else {
      onWrong();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 flex justify-center items-center z-[100]">
      <div className="bg-slate-900/90 p-8 rounded-2xl text-center w-96 shadow-[0_26px_60px_-22px_rgba(8,145,178,0.95)] border border-cyan-200/55 backdrop-blur-sm">
        <h2 className="text-2xl font-extrabold mb-4 text-cyan-200 tracking-wide">Solve to Continue!</h2>

        <div className="bg-slate-800/80 p-2 rounded-lg mb-4 border border-cyan-100/40">
          {questionData.question ? (
            <img
              src={questionData.question}
              alt="math question"
              className="w-full h-auto rounded-md"
              onError={(e) => { e.target.src = ""; }}
            />

          ) : (
            <p className="text-slate-300">No image</p>
          )}
        </div>
        <p className="text-cyan-100 mb-2">How many hearts are there?</p>
        <input
          autoFocus
          type="number"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="border-2 border-cyan-100/50 bg-white/95 p-3 w-full mb-4 rounded-lg text-center text-xl outline-none focus:ring-2 focus:ring-cyan-300"
          placeholder="Answer"
        />

        <button
          onClick={handleSubmit}
          className="bg-gradient-to-r from-cyan-400 to-teal-300 hover:from-cyan-300 hover:to-teal-200 text-slate-900 font-bold py-3 px-8 rounded-full transition-transform active:scale-95 border border-cyan-100"
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
};

export default ProblemDisplay;