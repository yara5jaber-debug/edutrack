import Link from "next/link";
import Image from "next/image";
import type { Course } from "@/types/course";

type CourseCardProps = {
  course: Course;
  isEnrolled: boolean;
};

export default function CourseCard({
  course,
  isEnrolled,
}: CourseCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-md">
      <div className="relative aspect-video bg-background">
        <Image
          src={course.thumbnail}
          alt=""
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />

        {isEnrolled && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
            Enrolled
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-primary">
            {course.category}
          </span>

          <span className="rounded-full bg-background px-3 py-1 text-xs text-muted">
            {course.level}
          </span>
        </div>

        <h2 className="mt-4 text-lg font-semibold text-foreground">
            <Link
                href={`/courses/${encodeURIComponent(course.id)}`}
                className="rounded-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
                {course.title}
            </Link>
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          {course.description}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex flex-wrap gap-4 border-t border-border pt-4 text-xs text-muted">
            <span>{course.totalLessons} lessons</span>
            <span>{course.durationHours} hours</span>
          </div>
        </div>
      </div>
    </article>
  );
}