import { pageMetadata } from "@/constants/dashboard-nav";
import { ProfileView } from "./_components/profile-view";

export const metadata = pageMetadata("Profile");

export default function ProfilePage() {
    return <ProfileView />;
}
