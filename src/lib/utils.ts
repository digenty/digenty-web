import { BranchLevels } from "@/api/types";
import { JWTPayload } from "@/types";
import { clsx, type ClassValue } from "clsx";
import { differenceInDays, differenceInMonths, differenceInWeeks, isToday, isYesterday } from "date-fns";
import { jwtDecode } from "jwt-decode";
import { twMerge } from "tailwind-merge";

export const MOBILE_VIEWPORT = 768;

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

const simpleHash = (text: string) => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Ensure the number is a 32-bit integer
  }
  return Math.abs(hash) % 21;
};

export const generateRandomColor = (text: string) => {
  const tailwindColors = [
    "bg-red-100",
    "bg-blue-100",
    "bg-green-100",
    "bg-yellow-100",
    "bg-purple-100",
    "bg-pink-100",
    "bg-indigo-100",
    "bg-teal-100",
    "bg-orange-100",
    "bg-lime-100",
    "bg-cyan-100",
    "bg-sky-100",
    "bg-emerald-100",
    "bg-fuchsia-100",
    "bg-rose-100",
    "bg-violet-100",
    "bg-amber-100",
    "bg-gray-100",
    "bg-slate-100",
    "bg-stone-100",
  ];

  return tailwindColors[simpleHash(text)];
};

export const formatDate = (dateInput: string | number | Date) => {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return ""; // handle invalid dates safely

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

export const decodeJWT = (token: string) => {
  try {
    const decodedToken = jwtDecode(token);
    if (!decodedToken || !decodedToken.exp) {
      return null;
    } else {
      const decoded = jwtDecode(token);
      return decoded as JWTPayload;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return null;
  }
};

export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);

    if (!decoded.exp) return true;

    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch {
    return true;
  }
};

export const parseCookieString = (string = "") => {
  try {
    return JSON.parse(string);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return null;
  }
};

export const getAcademicYears = (startYear = 2000) => {
  const currentYear = new Date().getFullYear();
  const endYear = currentYear + 2;
  const years = [];

  for (let year = startYear; year < endYear; year++) {
    years.push(`${year}/${year + 1}`);
  }
  return years;
};

export const getYearDifference = (from: string | Date) => {
  const start = new Date(from);
  const today = new Date();

  let years = today.getFullYear() - start.getFullYear();

  const isNotUpToYear = today.getMonth() < start.getMonth() || (today.getMonth() === start.getMonth() && today.getDate() < start.getDate());

  if (isNotUpToYear) {
    years -= 1;
  }

  return years;
};

export const formatRelativeDate = (date: Date) => {
  const now = new Date();

  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";

  const days = differenceInDays(now, date);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;

  const weeks = differenceInWeeks(now, date);
  if (weeks === 1) return "Last week";
  if (weeks < 4) return `${weeks} weeks ago`;

  const months = differenceInMonths(now, date);
  if (months === 1) return "Last month";
  return `${months} months ago`;
};

// The backend stores person names trimmed and in UPPERCASE ("ODUNUKWE"); show them as "Odunukwe", "Mary-Jane", "O'Neil".
export const formatPersonName = (value?: string | null) =>
  (value ?? "").toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());

export const toTitleCase = (value: string) =>
  value
    .replaceAll("_", " ")
    .split(" ")
    .filter(Boolean)
    .map(word => (word.length <= 4 && word === word.toUpperCase() ? word : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join(" ");

/** Turns codes like "JUNIOR_SECONDARY" inside a text into "Junior Secondary", leaving everything else alone. */
export const plainLabels = (text?: string | null) =>
  (text ?? "").replace(/\b[A-Z]+(?:_[A-Z]+)+\b/g, code =>
    code
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/\b[a-z]/g, letter => letter.toUpperCase()),
  );

export const LEVEL_ORDER: Record<string, number> = {
  CRECHE: 0,
  NURSERY: 1,
  KINDERGARTEN: 2,
  PRIMARY: 3,
  JUNIOR_SECONDARY: 4,
  SENIOR_SECONDARY: 5,
};

export const extractUniqueLevelsByType = (branches: BranchLevels[]) => {
  const uniqueLevels = new Set<string>();

  return branches
    .flatMap(branch =>
      branch.classLevels.map(level => ({
        ...level,
        branchId: branch?.branchId,
      })),
    )
    .filter(level => {
      if (uniqueLevels.has(level.levelType)) return false;
      uniqueLevels.add(level.levelType);
      return true;
    })
    .sort((a, b) => {
      const orderA = LEVEL_ORDER[a.levelType] ?? 99;
      const orderB = LEVEL_ORDER[b.levelType] ?? 99;
      return orderA - orderB;
    });
};

export const formatToDynamicRegex = (format: string, padding: number) => {
  if (format.length <= padding) return null;

  // prefix = leading letters
  const prefixMatch = format.match(/^[A-Za-z]+/);
  const prefix = prefixMatch?.[0] || "";

  // serial = last N digits (based on padding)
  const serial = format.slice(-padding);

  // ensure serial is actually digits
  if (!/^\d+$/.test(serial)) return null;

  // middle = everything between prefix and serial
  const middleStart = prefix.length;
  const middleEnd = format.length - padding;
  const middle = format.slice(middleStart, middleEnd);

  // build regex — alphanumeric middle chars stand in for digits (e.g. YEAR → \d{4}); separators like - or / stay literal
  const prefixRegex = prefix ? prefix : "[A-Za-z]+";
  const middleRegex = middle
    .split("")
    .map(ch => (/[A-Za-z0-9]/.test(ch) ? "\\d" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("");
  const serialRegex = `\\d{${padding}}`;

  return new RegExp(`^${prefixRegex}${middleRegex}${serialRegex}$`, "i");
};
