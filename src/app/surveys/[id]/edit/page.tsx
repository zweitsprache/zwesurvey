"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { getSurvey, updateSurvey, type Survey } from "@/lib/surveyStore";

// SurveyCreatorWidget uses browser-only APIs – load it only on the client
const SurveyCreatorWidget = dynamic(
  () => import("@/components/SurveyCreatorWidget"),
  { ssr: false }
);

export default function EditSurveyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);

  useEffect(() => {
    getSurvey(id).then((found) => {
      if (!found) {
        router.replace("/");
      } else {
        setSurvey(found);
      }
    }).catch(console.error);
  }, [id, router]);

  async function handleSave(json: object) {
    if (!survey) return;
    const title = (json as { title?: string }).title ?? survey.title;
    const updated = await updateSurvey(survey.id, { json, title });
    setSurvey(updated);
  }

  async function handlePublish() {
    if (!survey) return;
    await updateSurvey(survey.id, { published: true });
    router.push("/");
  }

  if (!survey) return null;

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-4 py-2 border-b bg-white z-10">
        <button
          onClick={() => router.push("/")}
          className="text-sm text-gray-500 hover:text-gray-800 transition"
        >
          ← Back
        </button>
        <span className="font-semibold text-sm">{survey.title}</span>
        <button
          onClick={handlePublish}
          className="bg-[#14213d] text-white text-sm px-4 py-1.5 rounded-lg hover:bg-[#1d2f56] transition"
        >
          Publish
        </button>
      </header>
      <div className="flex-1 overflow-hidden">
        <SurveyCreatorWidget surveyJson={survey.json} onSave={handleSave} />
      </div>
    </div>
  );
}
