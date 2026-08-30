import { useState } from "react";
import api from "../api/axios";
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, RotateCcw } from "lucide-react";

export default function QuizModal({ courseId, quiz = [], onQuizCompleted, currentScore }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [result, setResult] = useState(currentScore || null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!quiz || quiz.length === 0) {
    return (
      <div className="p-6 text-center bg-white border border-gray-200 rounded-lg">
        <HelpCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-500 text-xs">No quiz questions have been added to this course yet.</p>
      </div>
    );
  }

  const handleSelect = (qIdx, optIdx) => {
    if (result?.completedAt) return; // locked after submission unless retrying
    setSelectedAnswers({ ...selectedAnswers, [qIdx]: optIdx });
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount < quiz.length) {
      setError(`Please answer all ${quiz.length} questions before submitting.`);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post(`/progress/${courseId}/quiz`, { answers: selectedAnswers });
      setResult(data);
      if (onQuizCompleted) {
        onQuizCompleted(data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setResult(null);
    setError("");
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm text-gray-800">
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900">
            Course Quiz & Assessment
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Answer the multiple-choice questions to test your knowledge.
          </p>
        </div>

        {result && (
          <div
            className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 ${
              result.passed
                ? "bg-emerald-100 text-emerald-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {result.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            {result.passed ? "PASSED" : "FAILED"} ({result.score}/{result.totalQuestions || quiz.length})
          </div>
        )}
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {quiz.map((q, qIdx) => {
          const showGrading = result !== null;
          const isCorrect = selectedAnswers[qIdx] === q.correctAnswer;

          return (
            <div
              key={qIdx}
              className={`p-3.5 rounded-lg border text-xs ${
                showGrading
                  ? isCorrect
                    ? "bg-emerald-50 border-emerald-300"
                    : "bg-red-50 border-red-300"
                  : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-start gap-2 mb-2.5">
                <span className="w-5 h-5 rounded bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                  {qIdx + 1}
                </span>
                <h4 className="font-semibold text-gray-900">{q.question}</h4>
              </div>

              <div className="grid sm:grid-cols-2 gap-2 pl-7">
                {q.options.map((opt, optIdx) => {
                  const checked = selectedAnswers[qIdx] === optIdx;
                  const isThisCorrect = q.correctAnswer === optIdx;

                  let optStyles = "bg-white border-gray-200 text-gray-700 hover:bg-gray-100";
                  if (checked) {
                    optStyles = "bg-blue-50 border-blue-500 text-blue-900 font-semibold";
                  }
                  if (showGrading) {
                    if (isThisCorrect) {
                      optStyles = "bg-emerald-100 border-emerald-500 text-emerald-900 font-bold";
                    } else if (checked && !isThisCorrect) {
                      optStyles = "bg-red-100 border-red-400 text-red-900";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`text-left p-2.5 rounded border text-xs transition-colors flex items-center justify-between ${optStyles}`}
                    >
                      <span>{opt}</span>
                      {showGrading && isThisCorrect && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-1.5 shrink-0" />
                      )}
                      {showGrading && checked && !isThisCorrect && (
                        <XCircle className="w-3.5 h-3.5 text-red-600 ml-1.5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {showGrading && q.explanation && (
                <div className="mt-2.5 pl-7">
                  <div className="p-2 rounded bg-white border border-gray-200 text-[11px] text-gray-600">
                    <span className="font-semibold text-blue-600 mr-1">Explanation:</span>
                    {q.explanation}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error && <p className="text-red-600 text-xs">{error}</p>}

      {/* Submit / Retry */}
      <div className="pt-2">
        {!result ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold disabled:opacity-50 flex items-center gap-1"
          >
            <span>{submitting ? "Submitting..." : "Submit Quiz"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRetry}
            className="px-3.5 py-1.5 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-medium flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Retake Quiz</span>
          </button>
        )}
      </div>
    </div>
  );
}
