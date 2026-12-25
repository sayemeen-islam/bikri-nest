import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function UserProfilePage() {
  return (
    <div>
      <PageHeader title="Profile Settings" subtitle="Update your name, photo, phone and address." />
      <ProfileForm />
    </div>
  );
}
