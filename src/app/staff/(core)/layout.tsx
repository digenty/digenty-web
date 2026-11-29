import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { redirect } from "next/navigation";
import { getSessionData } from "../../actions/auth";
import { OnboardingFlow } from "@/components/Onboarding/OnboardingFlow";
import { SessionRefresher } from "@/components/SessionRefresher";
import { SessionExpiryWatcher } from "@/components/SessionExpiryWatcher";
import { PushRegistrar } from "@/components/PushRegistrar";
import { SubscriptionGate } from "@/components/SubscriptionGate";

export default async function CoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = await getSessionData();

  // A user with no schoolId yet has nothing for the dashboard shell to query, so they go through the
  // full-page welcome flow at /staff/onboarding (outside this layout) before seeing any of it.
  if (user && !user.schoolId) redirect("/staff/onboarding");

  return (
    <div className="bg-bg-default fixed inset-0 flex overflow-hidden leading-5">
      <SessionRefresher />
      <SessionExpiryWatcher />
      <PushRegistrar />
      <SubscriptionGate />
      <Sidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header />
        <div className="flex-1 overflow-y-auto">
          {children}
          <OnboardingFlow user={user} />
        </div>
      </div>
    </div>
  );
}
