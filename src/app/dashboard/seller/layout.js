import RoleGuard from "@/components/RoleGuard";
import DashboardLayout from "@/components/DashboardLayout";
import SellerGuard from "@/components/SellerGuard";

export default function SellerLayout({ children }) {
  return (
    <RoleGuard role="seller">
      <DashboardLayout role="seller">
        <SellerGuard>{children}</SellerGuard>
      </DashboardLayout>
    </RoleGuard>
  );
}
