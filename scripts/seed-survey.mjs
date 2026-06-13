// Run with: node --env-file=.env.local scripts/seed-survey.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS surveys (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL DEFAULT 'New Survey',
    json        JSONB NOT NULL DEFAULT '{}',
    published   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`;

const choices = [
  { value: 0, text: "trifft überhaupt nicht zu" },
  { value: 1, text: "trifft eher nicht zu" },
  { value: 2, text: "trifft eher zu" },
  { value: 3, text: "trifft vollständig zu" },
];

// One question per page. The question name encodes the category.
const allQuestions = [
  // Selbstgesteuert
  { name: "selbstgesteuert_1", title: "In meinem Kurs haben Lernende die Möglichkeit, Wissen und Lernwege selbst zu bestimmen." },
  { name: "selbstgesteuert_2", title: "In meinem Kurs überprüfen Lernende ihre Lernergebnisse selbst." },
  { name: "selbstgesteuert_3", title: "In meinem Kurs gestalten Lernende Ziele, Prozesse und Lernbedingungen mit." },
  { name: "selbstgesteuert_4", title: "In meinem Kurs werden Lernende darin unterstützt, die Verantwortung für ihr Lernen selbst zu übernehmen." },
  { name: "selbstgesteuert_5", title: "In meinem Kurs bin ich als Lehrende/Lehrender prozessverantwortlich und schaffe die Bedingungen für das gelingende Selbstlernen der Lernenden." },
  // Produktiv
  { name: "produktiv_1", title: "In meinem Kurs werden Vorerfahrung und Vorwissen der Lernenden eingebunden." },
  { name: "produktiv_2", title: "In meinem Kurs wird Lernenden Raum für Neugier und Entdeckungen geboten (Entdeckungsarbeit)." },
  { name: "produktiv_3", title: "In meinem Kurs nehmen Lernende unterschiedliche Perspektiven ein." },
  { name: "produktiv_4", title: "In meinem Kurs erhalten Lernende die Möglichkeit, eigene Sichtweisen zu hinterfragen." },
  // Aktivierend
  { name: "aktivierend_1", title: "In meinem Kurs bearbeiten Lernende konkrete Arbeitsaufträge." },
  { name: "aktivierend_2", title: "In meinem Kurs wird Lernenden ermöglicht, Lösungswege selbst zu planen, durchzuführen und zu überprüfen." },
  { name: "aktivierend_3", title: "In meinem Kurs entwickeln Lernende selbst Initiativen." },
  { name: "aktivierend_4", title: "In meinem Kurs wird Lernenden ermöglicht, praxis- und erlebnisorientiert zu arbeiten." },
  // Situativ
  { name: "situativ_1", title: "In meinem Kurs nutzen und reflektieren Lernende die Hier-und-jetzt-Situation." },
  { name: "situativ_2", title: "In meinem Kurs nimmt die Methode Bezug auf die Situation der Lerngruppe und ist auf die Situation der Lernenden und der Lerngruppe abgestimmt." },
  { name: "situativ_3", title: "In meinem Kurs erarbeiten Lernende Lösungen anhand von Praxisbeispielen." },
  { name: "situativ_4", title: "In meinem Kurs übertragen Lernende Musterlösungen in die eigene Praxis." },
  { name: "situativ_5", title: "In meinem Kurs werden Lernenden Empfehlungen für den Praxistransfer geboten." },
  // Sozial
  { name: "sozial_1", title: "In meinem Kurs erleben Lernende Wertschätzung." },
  { name: "sozial_2", title: "In meinem Kurs erhalten Lernende Zeit und Raum für ihre Fragen und Feedback." },
  { name: "sozial_3", title: "In meinem Kurs nehme ich Emotionen wahr." },
  { name: "sozial_4", title: "In meinem Kurs üben Lernende konstruktive Formen der Kommunikation." },
  { name: "sozial_5", title: "In meinem Kurs werden Lernende bei der kooperativen Erarbeitung von Lösungen gefördert." },
];

const pages = allQuestions.map((q) => ({
  name: q.name,
  elements: [
    {
      type: "radiogroup",
      name: q.name,
      title: q.title,
      isRequired: true,
      choices,
    },
  ],
}));

const introPage = {
  name: "participant_code",
  title: "Teilnahmecode",
  elements: [
    {
      type: "text",
      name: "participant_code",
      title: "Bitte geben Sie Ihren alphanumerischen Code ein.",
      description: "Erlaubt sind Buchstaben und Zahlen.",
      isRequired: true,
      maxLength: 64,
      validators: [
        {
          type: "regex",
          text: "Bitte nur Buchstaben und Zahlen eingeben.",
          regex: "^[A-Za-z0-9]+$",
        },
      ],
    },
  ],
};

const surveyJson = {
  title: "SPAS Kurs-Evaluation",
  showProgressBar: "top",
  showQuestionNumbers: "off",
  goNextPageAutomatic: true,
  pages: [introPage, ...pages],
};

// Delete existing record by title so re-running the script refreshes it
await sql`DELETE FROM surveys WHERE title = 'SPAS Kurs-Evaluation'`;

const id = crypto.randomUUID();
const title = surveyJson.title;

await sql`
  INSERT INTO surveys (id, title, json, published)
  VALUES (${id}, ${title}, ${JSON.stringify(surveyJson)}, true)
`;

console.log(`✓ Survey inserted: "${title}" (id: ${id}, ${pages.length + 1} pages including code page, published: true)`);
