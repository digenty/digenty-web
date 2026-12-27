import { formatPersonName } from "@/lib/utils";

const joinNames = (names: string[]) => (names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

const MAX_NAMES = 3;

/** "Ada Obi", "Ada Obi and Bola Ade", or "5 students" when there are too many to list (or their names aren't loaded). */
export const describePeople = (people: { firstName: string; lastName: string }[], count: number, noun: "student" | "parent") => {
  if (people.length === count && count > 0 && count <= MAX_NAMES) {
    return joinNames(people.map(person => formatPersonName(`${person.firstName} ${person.lastName}`)));
  }
  return count === 1 ? `this ${noun}` : `${count} ${noun}s`;
};

/** What the parent-delete box says about the children, who are kept. */
export const describeChildrenAfterParentDelete = (children: { id: number; fullName: string }[]) => {
  const names = [...new Map(children.map(child => [child.id, formatPersonName(child.fullName)])).values()];
  if (names.length === 0) return "The parent’s profile and login will be removed. No student is linked to them.";
  const who = names.length <= MAX_NAMES ? joinNames(names) : `${names.length} linked children`;
  return `The parent’s profile and login will be removed. ${who} will stay on record but will no longer be linked to this parent.`;
};
