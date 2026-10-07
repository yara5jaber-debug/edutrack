"use client";

import { useSearchParams } from "next/navigation";

type CourseEnrollmentFilterProps = {
  totalCount: number;
  enrolledCount: number;
};

export default function CourseEnrollmentFilter({
  totalCount,
  enrolledCount,
}: CourseEnrollmentFilterProps) {
  const searchParams = useSearchParams();
  const showEnrolled = searchParams.get("view") === "enrolled";

  function changeView(enrolledOnly: boolean) {
    const url = new URL(window.location.href);

    if (enrolledOnly) {
      url.searchParams.set("view", "enrolled");
    } else {
      url.searchParams.delete("view");
    }

    window.history.pushState(null, "", url.toString());
  }

  const options = [
    {
      label: "All courses",
      count: totalCount,
      enrolledOnly: false,
    },
    {
      label: "My courses",
      count: enrolledCount,
      enrolledOnly: true,
    },
  ];

  return (
    <div
      role="group"
      aria-label="Course enrollment filter"
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const isSelected = showEnrolled === option.enrolledOnly;

        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={isSelected}
            onClick={() => changeView(option.enrolledOnly)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground hover:bg-background"
            }`}
          >
            {option.label}

            <span className="rounded-full bg-current/10 px-2 py-0.5 text-xs">
              {option.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}