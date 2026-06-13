"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { getSurvey, type Survey } from "@/lib/surveyStore";

const SurveyViewer = dynamic(
  () => import("@/components/SurveyViewer"),
  { ssr: false }
);

export default function ViewSurveyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    getSurvey(id).then((found) => {
      if (!found || !found.published) {
        router.replace("/");
      } else {
        setSurvey(found);
      }
    }).catch(console.error);
  }, [id, router]);

  if (!survey) return null;

  if (completed) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Thank you!</h2>
        <p className="text-gray-500 mb-8">Your response has been recorded.</p>
        <button
          onClick={() => router.push("/")}
          className="bg-[#14213d] text-white px-6 py-2 rounded-lg hover:bg-[#1d2f56] transition"
        >
          Back to surveys
        </button>
      </main>
    );
  }

  return (
    <main className="w-full px-6 py-10">
      <SurveyViewer
        surveyJson={survey.json}
        onComplete={() => setCompleted(true)}
      />
    </main>
  );
}
