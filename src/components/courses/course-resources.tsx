import type { CourseResource } from "@/types/course";

type CourseResourcesProps = {
  resources: CourseResource[];
};

function getSafeResourceUrl(value: string): string | null {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

export default function CourseResources({
  resources,
}: CourseResourcesProps) {
  if (resources.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="course-resources-heading"
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <h2
        id="course-resources-heading"
        className="text-xl font-semibold text-foreground"
      >
        Learning resources
      </h2>

      <p className="mt-2 text-sm leading-7 text-muted">
        Explore supporting materials and useful links for this course.
      </p>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {resources.map((resource) => {
          const href = getSafeResourceUrl(resource.url);

          return (
            <li
              key={resource.id}
              className="flex flex-col rounded-xl border border-border p-4"
            >
              <span className="w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {resource.type}
              </span>

              <h3 className="mt-3 break-words text-sm font-semibold text-foreground">
                {resource.title}
              </h3>

              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 w-fit rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Open resource ↗
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <p className="mt-4 text-sm text-muted">
                  This resource is currently unavailable.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}