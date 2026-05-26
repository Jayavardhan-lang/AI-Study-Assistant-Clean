/**
 * components/QuizCard.jsx — Advanced MCQ card with explanation reveal
 *
 * Props:
 *   question   — { question, options, answer, explanation }
 *   index      — question number (0-based)
 *   selected   — currently selected option index or null
 *   revealed   — whether answers are revealed (after submission)
 *   onSelect   — callback(optionIndex)
 */

import "./QuizCard.css";

function QuizCard({ question, index, selected, revealed, onSelect }) {
  const isCorrect   = revealed && selected === question.answer;
  const isWrong     = revealed && selected !== question.answer && selected !== null;
  const isUnanswered= revealed && selected === null;

  return (
    <div className={`quiz-card glass-card ${
      revealed
        ? isCorrect    ? "quiz-card--correct"
        : isWrong      ? "quiz-card--wrong"
        : isUnanswered ? "quiz-card--missed"
        : ""
        : ""
    }`}>
      {/* Question Header */}
      <div className="quiz-question">
        <div className="quiz-question-num-wrap">
          <span className="quiz-question-num">Q{index + 1}</span>
          {revealed && (
            <span className={`quiz-result-badge ${
              isCorrect ? "badge-correct" : isWrong ? "badge-wrong" : "badge-missed"
            }`}>
              {isCorrect ? "✓ Correct" : isWrong ? "✗ Wrong" : "— Skipped"}
            </span>
          )}
        </div>
        <p className="quiz-question-text">{question.question}</p>
      </div>

      {/* Options */}
      <div className="quiz-options">
        {question.options.map((opt, i) => {
          let cls = "quiz-option";
          if (revealed) {
            if (i === question.answer)  cls += " quiz-option--correct";
            else if (i === selected)    cls += " quiz-option--wrong";
          } else if (i === selected) {
            cls += " quiz-option--selected";
          }

          return (
            <button
              key={i}
              className={cls}
              onClick={() => !revealed && onSelect(i)}
              disabled={revealed}
              id={`q${index}-opt${i}`}
            >
              <span className="quiz-option-letter">{["A", "B", "C", "D"][i]}</span>
              <span className="quiz-option-text">{opt}</span>
              {revealed && i === question.answer && (
                <span className="quiz-option-check">✓</span>
              )}
              {revealed && i === selected && i !== question.answer && (
                <span className="quiz-option-cross">✗</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation (shown after reveal) */}
      {revealed && question.explanation && (
        <div className="quiz-explanation">
          <span className="quiz-explanation-icon">💡</span>
          <span>{question.explanation}</span>
        </div>
      )}
    </div>
  );
}

export default QuizCard;
