"use client";

import { useEffect, useRef } from "react";
import { SurveyCreator, SurveyCreatorComponent } from "survey-creator-react";
import "survey-core/survey-core.min.css";
import "survey-creator-core/survey-creator-core.min.css";

// Set SurveyJS font variable globally once
if (typeof document !== "undefined") {
  document.documentElement.style.setProperty(
    "--sjs-font-family",
    "var(--font-encode-sans), Arial, Helvetica, sans-serif"
  );
}

interface SurveyCreatorWidgetProps {
  surveyJson?: object;
  onSave: (surveyJson: object) => void;
}

export default function SurveyCreatorWidget({
  surveyJson,
  onSave,
}: SurveyCreatorWidgetProps) {
  const creatorRef = useRef<SurveyCreator | null>(null);

  if (!creatorRef.current) {
    const creator = new SurveyCreator({
      showLogicTab: true,
      showTranslationTab: true,
      isAutoSave: false,
    });

    creator.saveSurveyFunc = (saveNo: number, callback: (num: number, success: boolean) => void) => {
      onSave(JSON.parse(creator.text));
      callback(saveNo, true);
    };

    creatorRef.current = creator;
  }

  useEffect(() => {
    if (surveyJson && creatorRef.current) {
      creatorRef.current.JSON = surveyJson;
    }
  }, [surveyJson]);

  return (
    <div style={{ height: "100vh" }}>
      <SurveyCreatorComponent creator={creatorRef.current} />
    </div>
  );
}
