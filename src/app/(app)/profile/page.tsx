import type { Metadata } from "next";
import { redirect } from "next/navigation";

import ProfileAchievements from "@/components/profile/profile-achievements";
import ProfileDetails from "@/components/profile/profile-details";
import ProfileEditForm from "@/components/profile/profile-edit-form";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Profile
        </h1>

        <p className="mt-2 text-base leading-6 text-muted">
          Manage how you appear across EduTrack.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <ProfileDetails user={user} />

        <ProfileEditForm
          key={user.id}
          userId={user.id}
          fullName={user.fullName}
          email={user.email}
          bio={user.bio ?? ""}
        />
      </div>

      <ProfileAchievements userId={user.id} />
    </div>
  );
}