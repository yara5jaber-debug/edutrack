import ResourceIcon from "@/components/courses/resource-icon";
import { getSafeResourceUrl } from "@/lib/resource-url";
import type { CourseResource } from "@/types/course";

type CourseResourceItemProps = {
  resource: CourseResource;
};

export default function CourseResourceItem({
  resource,
}: CourseResourceItemProps) {
  const href = getSafeResourceUrl(resource.url);

  return (
    <li className="flex items-center gap-4 px-4 py-4 sm:px-6">
      <ResourceIcon type={resource.type} />

      <div className="min-w-0 flex-1">
        <h3 className="wrap-break-word text-base font-medium leading-6 text-foreground">
          {resource.title}
        </h3>

        <p className="mt-0.5 text-xs uppercase text-muted">
          {resource.type}
        </p>
      </div>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Open

          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M15 3h6v6M10 14 21 3" />
            <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
          </svg>

          <span className="sr-only">
            : {resource.title} (opens in a new tab)
          </span>
        </a>
      ) : (
        <span className="shrink-0 text-xs text-muted">
          Unavailable
        </span>
      )}
    </li>
  );
}