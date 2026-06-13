"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSurveys, createSurvey, deleteSurvey, updateSurvey, type Survey } from "@/lib/surveyStore";

export default function HomePage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);

  useEffect(() => {
    getSurveys().then(setSurveys).catch(console.error);
  }, []);

  async function handleNew() {
    const id = crypto.randomUUID();
    await createSurvey({
      id,
      title: "New Survey",
      json: { title: "New Survey", pages: [{ elements: [] }] },
      published: false,
      createdAt: new Date().toISOString(),
    });
    window.location.href = `/surveys/${id}/edit`;
  }

  async function handleDelete(id: string) {
    await deleteSurvey(id);
    getSurveys().then(setSurveys).catch(console.error);
  }

  async function handleTogglePublish(survey: Survey) {
    await updateSurvey(survey.id, { published: !survey.published });
    getSurveys().then(setSurveys).catch(console.error);
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Surveys</h1>
        <button
          onClick={handleNew}
          className="bg-[#14213d] text-white px-4 py-2 rounded-lg hover:bg-[#1d2f56] transition"
        >
          + New Survey
        </button>
      </div>

      {surveys.length === 0 ? (
        <p className="text-gray-500">No surveys yet. Create one to get started.</p>
      ) : (
        <ul className="space-y-4">
          {surveys.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between border rounded-lg p-4 bg-white shadow-sm"
            >
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-gray-400">
                  {new Date(s.createdAt).toLocaleDateString()} &middot;{" "}
                  <span className={s.published ? "text-green-600" : "text-yellow-600"}>
                    {s.published ? "Published" : "Draft"}
                  </span>
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/surveys/${s.id}/edit`}
                  className="px-3 py-1 text-sm rounded border hover:bg-gray-50 transition"
                >
                  Edit
                </Link>
                {s.published && (
                  <Link
                    href={`/surveys/${s.id}`}
                    className="px-3 py-1 text-sm rounded border text-[#14213d] hover:bg-[#e8edf7] transition"
                  >
                    View
                  </Link>
                )}
                <button
                  onClick={() => handleTogglePublish(s)}
                  className={`px-3 py-1 text-sm rounded border transition ${
                    s.published
                      ? "text-yellow-700 hover:bg-yellow-50"
                      : "text-green-700 hover:bg-green-50"
                  }`}
                >
                  {s.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="px-3 py-1 text-sm rounded border text-red-600 hover:bg-red-50 transition"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
