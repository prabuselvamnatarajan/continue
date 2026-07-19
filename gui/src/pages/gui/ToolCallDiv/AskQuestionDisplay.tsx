import { ToolCallState } from "core";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { updateToolCallArgs } from "../../../redux/slices/sessionSlice";
import { callToolById } from "../../../redux/thunks/callToolById";
import { AppThunkDispatch } from "../../../redux/store";
import {
  CheckIcon,
  AdjustmentsHorizontalIcon,
} from "@heroicons/react/24/outline";

interface AskQuestionDisplayProps {
  toolCallState: ToolCallState;
  historyIndex: number;
}

export function AskQuestionDisplay({
  toolCallState,
  historyIndex,
}: AskQuestionDisplayProps) {
  const dispatch = useDispatch<AppThunkDispatch>();
  const { toolCall, parsedArgs, status } = toolCallState;
  const questions = parsedArgs?.questions || [];
  const title = parsedArgs?.title || "Questionnaire Form";

  // Track checked options: questionId -> array of optionIds
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  // Track custom text answers: questionId -> custom message string
  const [customs, setCustoms] = useState<Record<string, string>>({});

  const handleOptionChange = (
    questionId: string,
    optionId: string,
    isMultiple: boolean,
    checked: boolean,
  ) => {
    setSelected((prev) => {
      const current = prev[questionId] || [];
      if (isMultiple) {
        if (checked) {
          return { ...prev, [questionId]: [...current, optionId] };
        } else {
          return {
            ...prev,
            [questionId]: current.filter((id) => id !== optionId),
          };
        }
      } else {
        return { ...prev, [questionId]: checked ? [optionId] : [] };
      }
    });
  };

  const handleCustomChange = (questionId: string, value: string) => {
    setCustoms((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    const answers = questions.map((q: any) => ({
      questionId: q.id,
      selectedOptions: selected[q.id] || [],
      customMessage: customs[q.id] || "",
    }));

    dispatch(
      updateToolCallArgs({
        toolCallId: toolCall.id,
        args: { ...parsedArgs, answers },
      }),
    );

    dispatch(
      callToolById({
        toolCallId: toolCall.id,
      }),
    );
  };

  // If the tool is already executed, render a summary of answers
  if (status === "done") {
    const submittedAnswers = parsedArgs?.answers || [];
    return (
      <div className="bg-editor border-success/30 rounded-default m-2 border p-3 text-xs">
        <div className="text-success mb-2 flex items-center gap-1.5 font-bold">
          <CheckIcon className="h-4 w-4" />
          <span>Answers Submitted Successfully</span>
        </div>
        <div className="space-y-2">
          {questions.map((q: any) => {
            const ans = submittedAnswers.find(
              (a: any) => a.questionId === q.id,
            );
            const selectedLabels = q.options
              ?.filter((o: any) => ans?.selectedOptions?.includes(o.id))
              ?.map((o: any) => o.label)
              .join(", ");
            return (
              <div
                key={q.id}
                className="border-t border-gray-700/30 pt-2 first:border-0 first:pt-0"
              >
                <div className="text-description-muted">{q.prompt}</div>
                {selectedLabels && (
                  <div className="text-foreground pl-3 font-semibold">
                    ✓ {selectedLabels}
                  </div>
                )}
                {ans?.customMessage && (
                  <div className="text-foreground pl-3 italic">
                    ✍ {ans.customMessage}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-editor border-command-border rounded-default outline-command-border m-2 flex flex-col p-4 text-xs outline outline-1">
      <div className="border-command-border text-foreground mb-3 flex items-center gap-2 border-b pb-2 font-bold">
        <AdjustmentsHorizontalIcon className="text-accent h-4 w-4" />
        <span>{title}</span>
      </div>

      <div className="space-y-4">
        {questions.map((q: any) => {
          const isMultiple = !!q.allow_multiple;
          const currentSelection = selected[q.id] || [];

          return (
            <div key={q.id} className="space-y-2">
              <div className="text-foreground font-semibold">{q.prompt}</div>

              <div className="space-y-1.5 pl-1">
                {q.options?.map((o: any) => {
                  const isChecked = currentSelection.includes(o.id);
                  return (
                    <label
                      key={o.id}
                      className="hover:bg-accent/5 rounded-default flex cursor-pointer items-center gap-2 px-2 py-1 transition-colors"
                    >
                      <input
                        type={isMultiple ? "checkbox" : "radio"}
                        name={q.id}
                        checked={isChecked}
                        disabled={status !== "generated"}
                        onChange={(e) =>
                          handleOptionChange(
                            q.id,
                            o.id,
                            isMultiple,
                            e.target.checked,
                          )
                        }
                        className="accent-accent cursor-pointer"
                      />
                      <span className="text-foreground-muted">{o.label}</span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-1 pl-1">
                <input
                  type="text"
                  placeholder="Other response..."
                  value={customs[q.id] || ""}
                  disabled={status !== "generated"}
                  onChange={(e) => handleCustomChange(q.id, e.target.value)}
                  className="bg-input border-command-border rounded-default text-foreground placeholder:text-description-muted focus:border-accent w-full border px-2 py-1 text-xs outline-none transition-colors"
                />
              </div>
            </div>
          );
        })}
      </div>

      {status === "generated" && (
        <button
          onClick={handleSubmit}
          className="bg-accent text-accent-foreground rounded-default mt-4 flex items-center justify-center gap-1.5 py-1.5 font-bold shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
        >
          <CheckIcon className="h-4 w-4" />
          <span>Submit Answers</span>
        </button>
      )}

      {status === "calling" && (
        <div className="text-description-muted mt-4 flex items-center justify-center gap-2 italic">
          <div className="h-3 w-3 animate-spin rounded-full border border-gray-400 border-t-transparent" />
          <span>Submitting...</span>
        </div>
      )}
    </div>
  );
}
