import type { User } from "../context/AuthContext";
import { socialFields, professionalFields } from "../lib/profile";

const groups = [
  { title: "Social Links", fields: socialFields, style: "hover:underline" },
  {
    title: "Professional Links",
    fields: professionalFields,
    style: "border border-indigo-600 px-4 py-2 rounded-lg",
  },
];

export default function ProfileLinks({
  links,
  showEmpty = false,
}: {
  links: User["socialLinks"];
  showEmpty?: boolean;
}) {
  return groups.map(({ title, fields, style }) => {
    const visible = fields.filter((key) => /^https?:\/\//i.test(links?.[key] ?? ""));
    if (!visible.length && !showEmpty) return null;
    return (
      <section className="mt-6" key={title}>
        <h2 className="text-xl font-semibold">{title}</h2>
        <div className="flex flex-wrap gap-3 mt-3">
          {!visible.length && <p>No {title.toLowerCase()} added.</p>}
          {visible.map((key) => (
            <a
              key={key}
              href={links?.[key]}
              target="_blank"
              rel="noopener noreferrer"
              className={"text-indigo-600 capitalize " + style}
            >
              {key === "resume" ? "View Resume" : key}
            </a>
          ))}
        </div>
      </section>
    );
  });
}
