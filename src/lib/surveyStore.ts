// API-backed survey store. All operations talk to /api/surveys.

export interface Survey {
  id: string;
  title: string;
  json: object;
  published: boolean;
  createdAt: string;
}

export async function getSurveys(): Promise<Survey[]> {
  const res = await fetch("/api/surveys");
  if (!res.ok) throw new Error("Failed to fetch surveys");
  return res.json();
}

export async function getSurvey(id: string): Promise<Survey | null> {
  const res = await fetch(`/api/surveys/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch survey");
  return res.json();
}

export async function createSurvey(survey: Survey): Promise<Survey> {
  const res = await fetch("/api/surveys", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(survey),
  });
  if (!res.ok) throw new Error("Failed to create survey");
  return res.json();
}

export async function updateSurvey(
  id: string,
  patch: Partial<Omit<Survey, "id" | "createdAt">>
): Promise<Survey> {
  const res = await fetch(`/api/surveys/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error("Failed to update survey");
  return res.json();
}

export async function deleteSurvey(id: string): Promise<void> {
  const res = await fetch(`/api/surveys/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete survey");
}
