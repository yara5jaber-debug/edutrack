import CourseResourceItem from "@/components/courses/course-resource-item";
import type { CourseResource } from "@/types/course";

type CourseResourcesProps = {
  resources: CourseResource[];
};

export default function CourseResources({
  resources,
}: CourseResourcesProps) {
  if (resources.length === 0) {
    return (
      <section
        aria-labelledby="empty-resources-heading"
        className="rounded-2xl border border-border bg-surface p-8 text-center"
      >
        <h2
          id="empty-resources-heading"
          className="text-base font-semibold text-foreground"
        >
          No resources available
        </h2>

        <p className="mt-2 text-sm text-muted">
          Supporting materials will appear here when available.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Course resources">
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        {resources.map((resource) => (
          <CourseResourceItem
            key={resource.id}
            resource={resource}
          />
        ))}
      </ul>
    </section>
  );
}