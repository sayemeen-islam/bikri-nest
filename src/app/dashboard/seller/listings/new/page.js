import ListingForm from "@/components/ListingForm";
import { PageHeader } from "@/components/ui";

export default function CreateListingPage() {
  return (
    <div>
      <PageHeader title="Create Listing" subtitle="Submitted as pending — an admin approves it before it appears publicly. Prices are confirmed server-side at checkout." />
      <ListingForm />
    </div>
  );
}
