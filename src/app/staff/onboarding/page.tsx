import { OnboardingWizard } from "@/components/Onboarding/OnboardingWizard";
import { getSessionData } from "../../actions/auth";

export default async function OnboardingPage() {
  const { user } = await getSessionData();

  return <OnboardingWizard hadSchoolOnLoad={!!user?.schoolId} />;
}
