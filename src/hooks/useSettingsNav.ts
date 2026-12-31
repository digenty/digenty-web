import { SETTINGS_NAV } from "@/components/AllSettings/settingsConstants";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";

/** The settings sections this person may open. */
export const useSettingsNav = () => {
  const { permissions } = useLoggedInUser();
  return SETTINGS_NAV.filter(item => !item.canView || item.canView(permissions));
};
