"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Biodata } from "./Biodata";
import StudentAcademicRecord from "./StudentAcademicRecord";
import StudentInvoiceTable from "./StudentInvoiceTable";
import { cn } from "@/lib/utils";
import { Student } from "@/api/types";

const tabs = [
  { label: "Overview", value: "biodata" },
  { label: "Fees", value: "invoices" },
  { label: "Academic", value: "academic-records" },
];

export default function StudentTabs({ student }: { student: Student }) {
  const router = useRouter();
  const params = useSearchParams();
  const activeTab = params.get("tab");

  useEffect(() => {
    if (!activeTab) {
      router.push("?tab=biodata");
    }
  }, [activeTab, router]);

  return (
    <div className="mt-2 w-full">
      <div className="border-border-default relative flex w-full border-b">
        {tabs.map(tab => (
          <div
            onClick={() => router.push(`?tab=${tab.value}`)}
            key={tab.value}
            className={cn(
              "relative -mb-px cursor-pointer px-5 py-3 text-sm font-medium transition-all duration-150",
              activeTab === tab.value ? "text-text-default border-text-default border-b-2" : "text-text-muted hover:text-text-default",
            )}
          >
            {tab.label}
          </div>
        ))}
      </div>

      <div className="mt-4 md:mt-6">
        {activeTab === "biodata" && <Biodata student={student} />}
        {activeTab === "invoices" && (
          <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-3 md:p-5">
            <StudentInvoiceTable studentId={student.id} />
          </div>
        )}
        {activeTab === "academic-records" && (
          <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-3 md:p-5">
            <StudentAcademicRecord studentId={student.id} armId={student.armId} />
          </div>
        )}
      </div>
    </div>
  );
}
