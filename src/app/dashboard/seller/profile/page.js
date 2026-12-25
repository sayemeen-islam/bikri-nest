import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function SellerProfilePage() {
  return (
    <div>
      <PageHeader title="Profile Settings" subtitle="Update your public seller profile and business information." />
      <ProfileForm isSeller />
    </div>
  );
}
