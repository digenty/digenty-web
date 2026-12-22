import { cn } from "@/lib/utils";
import { Avatar } from "../Avatar";

const TONES = ["bg-[#FFD9F2] text-[#9b1c6e]", "bg-[#FFEFC2] text-[#8a5a00]", "bg-[#DCE8FF] text-[#2754a8]", "bg-[#E7DBFF] text-[#5b2fb3]"];

type PersonAvatarProps = {
  id: number;
  firstName?: string;
  lastName?: string;
  image?: string | null;
};

/** The person's photo, or coloured initials (colour picked from the id so it stays stable) when they have none. */
export const PersonAvatar = ({ id, firstName, lastName, image }: PersonAvatarProps) => {
  if (image) return <Avatar className="size-9" url={image} />;
  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase();
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold", TONES[id % TONES.length])}>
      {initials}
    </span>
  );
};
