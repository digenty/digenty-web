"use client";

import { Approve, ArrowGoBack, Calendar, ShareBox } from "@digenty/icons";
import { Term } from "@/api/types";

import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useSubmitClassReport } from "@/hooks/queryHooks/useClass";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { cn } from "@/lib/utils";
import { History, MoreHorizontalIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { StudentRow } from "../../ClassOverview/ClassReport/students";
import { ApproveModal } from "../AllClassesModal";
import { ReturnModal } from "./ClassReportModal";
import { PastResultsSheet } from "./PastResultsSheet";
import { toast } from "@/components/Toast";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";
import { getApiErrorReason } from "@/lib/apiError";

export const ReportHeader = ({
  termSelected,
  setTermSelected,
  activeSession,
  setActiveSession,

  students,
  activeFilter,
  setActiveFilter,
  onExport,
  classArmName,
  classArmReportId,
  reportStatus,
}: {
  termSelected: Term | null;
  setTermSelected: React.Dispatch<React.SetStateAction<Term | null>>;
  activeSession: string | null;
  setActiveSession: React.Dispatch<React.SetStateAction<string | null>>;
  students: StudentRow[];
  activeFilter: string;
  setActiveFilter: (filter: string) => void;
  onExport?: (format?: "pdf" | "png") => void;
  classArmName: string;
  classArmReportId?: number;
  reportStatus?: "APPROVED" | "NOT_SUBMITTED" | "SUBMITTED" | "PENDING_APPROVAL" | "EDIT_REQUEST";
}) => {
  const isMobile = useIsMobile();
  const isStudentView = activeFilter !== "spreadsheet" && activeFilter !== "promotion";

  const [openApprove, setOpenApprove] = useState(false);
  const [openReturn, setOpenReturn] = useState(false);
  const [openPast, setOpenPast] = useState(false);
  const [returnReason, setReturnReason] = useState("");

  const user = useLoggedInUser();

  const { mutate: submitReport, isPending: isSubmitting } = useSubmitClassReport();

  const handleApprove = () => {
    if (!classArmReportId) return;
    submitReport(
      { classArmReportId, status: "APPROVED" },
      {
        onSuccess: () => {
          toast({
            title: "Result approved successfully",
            description: "You have successfully approved the result",
            type: "success",
          });
          setOpenApprove(false);
        },
        onError: error => {
          toast({
            title: "Failed to approve result",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleReturn = () => {
    if (!classArmReportId) return;
    submitReport(
      { classArmReportId, status: "NOT_SUBMITTED", reason: returnReason },
      {
        onSuccess: () => {
          toast({
            title: "Result returned for correction",
            description: "You have successfully returned the result for correction",
            type: "success",
          });
          setOpenReturn(false);
        },
        onError: error => {
          toast({
            title: "Failed to return result",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      },
    );
  };

  const activeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const classId = pathname.split("/")[4];
  const armId = pathname.split("/")[6];

  useEffect(() => {
    if (isMobile && activeFilter !== "spreadsheet" && activeFilter !== "promotion" && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [activeFilter, isMobile]);

  useBreadcrumb([
    { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
    { label: "All Classes", url: "/staff/classes-and-subjects/all-classes" },
    {
      label: classArmName,
      // classArmName is required for the class page to render its title — without it here,
      // navigating back via this crumb lands on the right class but shows a blank name.
      url: `/staff/classes-and-subjects/all-classes/${classId}/arm/${armId}?classArmName=${classArmName.replaceAll(" ", "-")}`,
    },
    { label: "Class Report", url: "" },
  ]);

  const { data: terms, isPending: loadingTerms } = useGetTerms(user.schoolId);

  useEffect(() => {
    if (terms) {
      const thirdTerm = terms.data.terms.find((term: Term) => term.term === "THIRD");
      const activeTerm = terms.data.terms.find((term: Term) => term.isActiveTerm);
      setTermSelected(thirdTerm ?? activeTerm);
      setActiveSession(terms.data.academicSessionName);
    }
  }, [setActiveSession, setTermSelected, terms]);
  return (
    <div className="w-min-full w-screen pr-12">
      {openApprove && (
        <ApproveModal
          openApproveModal={openApprove}
          setOpenApproveModal={setOpenApprove}
          classArmName={classArmName}
          onConfirm={handleApprove}
          isSubmitting={isSubmitting}
        />
      )}
      {openPast && (
        <PastResultsSheet
          open={openPast}
          setOpen={setOpenPast}
          students={students.map(student => ({ id: student.id, name: student.name }))}
          defaultStudentId={isStudentView ? Number(activeFilter) : undefined}
        />
      )}
      {openReturn && (
        <ReturnModal
          openReturnModal={openReturn}
          setOpenReturnModal={setOpenReturn}
          classArmName={classArmName}
          onConfirm={handleReturn}
          isSubmitting={isSubmitting}
          returnReason={returnReason}
          setReturnReason={setReturnReason}
        />
      )}
      <div className="px-4 pt-3 md:hidden">
        <BackButton />
      </div>
      <div className="border-border-default border-b">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between md:px-8 md:py-4">
          <div className="flex items-center justify-between gap-3 px-4 py-2 md:p-0">
            <h2 className="text-text-default text-lg font-semibold">{classArmName}</h2>

            {!terms || loadingTerms ? (
              <Skeleton className="bg-bg-input-soft h-9 w-40" />
            ) : (
              <Select
                onValueChange={value => {
                  const term = terms.data.terms?.find((term: Term) => term.termId === Number(value));
                  setTermSelected(term);
                }}
              >
                <SelectTrigger className="border-border-darker h-8! w-fit border focus-visible:ring-0">
                  <Calendar fill="var(--color-icon-default-muted )" className="size-4" />
                  <span className="text-text-default text-sm font-medium capitalize">
                    {activeSession} {termSelected?.term.toLowerCase()}
                  </span>
                </SelectTrigger>
                <SelectContent className="bg-bg-card border-border-default">
                  {terms.data.terms.map((term: Term) => (
                    <SelectItem key={term.termId} value={String(term.termId)} className="text-text-default text-sm font-medium capitalize">
                      {activeSession} {term.term.toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="border-border-default border-t py-1 md:border-none">
            <div className="flex items-center gap-1 px-4 py-2 md:p-0">
              <Button
                onClick={() => setOpenPast(true)}
                className="bg-bg-state-secondary border-border-default text-text-default flex h-8 items-center gap-1 rounded-md border px-2.5 text-sm font-medium"
              >
                <History className="text-icon-default-muted size-4" /> Past results
              </Button>
              {!reportStatus ? (
                <>
                  <Skeleton className="bg-bg-input-soft hidden h-8 w-22 md:block" />
                  <Skeleton className="bg-bg-input-soft h-8 w-36" />
                </>
              ) : (
                <>
                  <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
                    {isStudentView ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger className="bg-bg-state-secondary border-border-default text-text-default hidden h-8 w-22! cursor-pointer items-center justify-center gap-1 rounded-md border text-sm font-medium focus-visible:ring-0 focus-visible:outline-none md:flex">
                          <ShareBox fill="var(--color-icon-default-muted)" /> Export
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-bg-card border-border-default text-text-default py-2.5 shadow-sm">
                          <DropdownMenuItem
                            className="hover:bg-bg-basic-gray-alpha-2! cursor-pointer gap-2.5 px-3 py-0.5"
                            onClick={() => onExport?.("pdf")}
                          >
                            Export as PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="hover:bg-bg-basic-gray-alpha-2! cursor-pointer gap-2.5 px-3 py-0.5"
                            onClick={() => onExport?.("png")}
                          >
                            Export as PNG
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <Button
                        onClick={() => onExport?.()}
                        className="bg-bg-state-secondary border-border-default text-text-default hidden h-8 w-22! items-center gap-1 rounded-md border text-sm font-medium md:flex"
                      >
                        <ShareBox fill="var(--color-icon-default-muted)" /> Export
                      </Button>
                    )}
                  </PermissionCheck>
                  {(reportStatus === "PENDING_APPROVAL" || reportStatus === "APPROVED" || reportStatus === "EDIT_REQUEST") && (
                    <Button
                      onClick={() => setOpenReturn(true)}
                      className="bg-bg-state-destructive hover:bg-bg-state-destructive/90! border-border-default text-text-white-default flex h-8 w-39.5! items-center gap-1 rounded-md border text-sm font-medium md:w-33.5"
                    >
                      <ArrowGoBack fill="var(--color-icon-white-default)" /> Return Result
                    </Button>
                  )}
                  {reportStatus !== "APPROVED" && (
                    <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
                      <Button
                        onClick={() => setOpenApprove(true)}
                        className="bg-bg-state-primary hover:bg-bg-state-primary/90! border-border-default text-text-white-default flex h-8 w-39.5 items-center gap-1 rounded-md border text-sm font-medium md:w-36.5"
                      >
                        <Approve fill="var(--color-icon-white-default)" />
                        Approve Result
                      </Button>
                    </PermissionCheck>
                  )}
                </>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger
                  onClick={evt => evt.stopPropagation()}
                  className="bg-bg-state-soft b text-text-default flex h-8 w-8! cursor-pointer content-center items-center justify-center rounded-md focus-visible:ring-0 focus-visible:outline-none md:hidden"
                >
                  <MoreHorizontalIcon className="text-icon-default-muted size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-bg-card border-border-default text-text-default py-2.5 shadow-sm">
                  <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
                    {isStudentView ? (
                      <>
                        <DropdownMenuItem
                          className="hover:bg-bg-basic-gray-alpha-2! cursor-pointer gap-2.5 px-3 py-0.5"
                          onClick={() => onExport?.("pdf")}
                        >
                          <ShareBox fill="var(--color-icon-default-muted)" /> Export as PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="hover:bg-bg-basic-gray-alpha-2! cursor-pointer gap-2.5 px-3 py-0.5"
                          onClick={() => onExport?.("png")}
                        >
                          <ShareBox fill="var(--color-icon-default-muted)" /> Export as PNG
                        </DropdownMenuItem>
                      </>
                    ) : (
                      <DropdownMenuItem className="hover:bg-bg-basic-gray-alpha-2! cursor-pointer gap-2.5 px-3 py-0.5" onClick={() => onExport?.()}>
                        <ShareBox fill="var(--color-icon-default-muted)" /> Export
                      </DropdownMenuItem>
                    )}
                  </PermissionCheck>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
        {isMobile && (
          <div className="border-border-default hide-scrollbar flex w-screen overflow-x-auto border-t py-2">
            <div className="bg-bg-card sticky left-0 z-10 flex gap-2 px-4">
              <Button
                onClick={() => setActiveFilter("spreadsheet")}
                className={cn(
                  "bg-bg-state-soft text-text-subtle no-wrap h-7! w-fit rounded-md px-2 text-sm font-medium",
                  activeFilter === "spreadsheet" && "bg-bg-state-primary text-text-white-default hover:bg-bg-state-primary-hover!",
                )}
              >
                Spreadsheet
              </Button>
            </div>

            <div className="flex gap-2 pr-4">
              {students.map(student => (
                <Button
                  ref={activeFilter === student.id.toString() ? activeRef : null}
                  onClick={() => setActiveFilter(student.id.toString())}
                  key={student.id}
                  className={cn(
                    "bg-bg-state-soft text-text-subtle no-wrap h-7! w-fit rounded-md px-2 text-sm font-medium",
                    activeFilter === student.id.toString() && "bg-bg-state-primary text-text-white-default hover:bg-bg-state-primary-hover!",
                  )}
                >
                  {student.name}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
