import type { Collaboration } from "../context/AuthContext";

export default function CollaborationSummary({ value }: { value?: Collaboration }) {
  if (!value?.available) return null;

  return (
    <section className="mt-6 space-y-2 rounded-xl border border-indigo-600 p-4 wrap-anywhere">
      <h2 className="text-lg font-semibold">Available for collaboration</h2>
      <div className="flex flex-wrap gap-2">
        {value.goals.map(goal => (
          <span key={goal} className="rounded-full bg-indigo-600/10 px-3 py-1 text-sm">{goal}</span>
        ))}
      </div>
      {value.experience && <p>Experience: {value.experience}</p>}
      {value.dailyAvailability && <p>Daily availability: {value.dailyAvailability}</p>}
      {value.technologies.length > 0 && <p>Preferred technologies: {value.technologies.join(", ")}</p>}
      <p className="whitespace-pre-wrap">{value.description}</p>
    </section>
  );
}
