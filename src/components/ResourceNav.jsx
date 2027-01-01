import "./ResourceNav.css";

const resources = [
  ["guide", "Visa Guide", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
  ["blog", "Blogs", "M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4"],
  ["experiences", "Interview Experiences", "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z M8 9h8 M8 13h5"],
  ["checklists", "Document Checklists", "M3 7l2 2 4-5 M12 7h9 M3 16l2 2 4-5 M12 16h9"],
];

export default function ResourceNav({ blogs = false, active }) {
  const current = blogs ? "blog" : active || "guide";
  return (
    <nav className="resource-nav" aria-label="Resources">
      {resources.map(([path, label, icon]) => (
        <a key={path} href={`/${path}/`} aria-current={current === path ? "page" : undefined}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
            <path d={icon} />
          </svg>
          {label}
        </a>
      ))}
    </nav>
  );
}
