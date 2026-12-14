import { StudentAttendance } from "@/api/types";
import { DataTable } from "@/components/DataTable";
import { useState } from "react";
import { getColumns } from "./AttendanceColumns";
import type { SessionSlot } from ".";

export const AttendanceTable = ({ roster, slots }: { roster: StudentAttendance[]; slots: SessionSlot[] }) => {
  const [page, setPage] = useState(1);

  const columns = getColumns(slots);

  const pageSize = 10;

  return (
    <div className="border-border-default bg-bg-default shadow-light overflow-hidden rounded-2xl border p-3 md:p-4">
      <DataTable
        columns={columns}
        data={roster}
        totalCount={roster.length}
        page={page}
        setCurrentPage={setPage}
        pageSize={pageSize}
        showPagination={false}
        fullBorder
        headerBg
        classNames={{ tableWrapper: "rounded-xl" }}
      />
    </div>
  );
};
