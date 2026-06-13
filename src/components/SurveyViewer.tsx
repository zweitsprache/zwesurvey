"use client";

import { useRef } from "react";
import { Survey } from "survey-react-ui";
import { Model } from "survey-core";
import "survey-core/survey-core.min.css";

// Set SurveyJS font variable globally once
if (typeof document !== "undefined") {
  document.documentElement.style.setProperty(
    "--sjs-font-family",
    "var(--font-encode-sans), Arial, Helvetica, sans-serif"
  );
}

interface SurveyViewerProps {
  surveyJson: object;
  onComplete?: (result: object) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export default function SurveyViewer({ surveyJson, onComplete }: SurveyViewerProps) {
  const surveyRef = useRef<Model | null>(null);

  if (!surveyRef.current) {
    const source = surveyJson as {
      pages?: Array<Record<string, unknown>>;
    };
    const pages = source.pages ?? [];
    const [codePage, ...questionPages] = pages;
    const randomizedPages = codePage
      ? [codePage, ...shuffleArray(questionPages)]
      : shuffleArray(questionPages);

    surveyRef.current = new Model({
      ...source,
      pages: randomizedPages,
    });
  }

  const survey = surveyRef.current;

  if (onComplete) {
    survey.onComplete.add((sender) => {
      onComplete(sender.data);
    });
  }

  return <Survey model={survey} />;
}
