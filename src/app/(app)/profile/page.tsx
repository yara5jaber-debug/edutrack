import type { Metadata } from "next";
import { redirect } from "next/navigation";

import ProfileDetails from "@/components/profile/profile-details";
import ProfileEditForm from "@/components/profile/profile-edit-form";
import PageHeader from "@/components/shared/page-header";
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
    <div className="space-y-8">
      <PageHeader
        eyebrow="Your account"
        title="My profile"
        description="Manage your personal information and make yourself at home."
      />

      <ProfileDetails user={user} />

      <ProfileEditForm
        key={user.id}
        userId={user.id}
        fullName={user.fullName}
      />
    </div>
  );
}