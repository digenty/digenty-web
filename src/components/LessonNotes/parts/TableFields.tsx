import { Plus, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { LessonButton } from "../shared/LessonButton";
import { fieldClass } from "../shared/styles";
import { PartFieldsProps } from "./types";

export const TableFields = ({ part, content, onChange }: PartFieldsProps) => {
  const columns = part.columns ?? [];
  const rows = content.rows ?? [];
  const change = (rowIndex: number, columnIndex: number, value: string) =>
    onChange({ rows: rows.map((row, r) => (r === rowIndex ? columns.map((_, c) => (c === columnIndex ? value : (row[c] ?? ""))) : row)) });

  return (
    <>
      <div className="border-border-default overflow-x-auto rounded-xl border">
        <Table className="min-w-120">
          <TableHeader className="bg-bg-muted">
            <TableRow className="border-border-default">
              {columns.map(column => (
                <TableHead key={column} className="text-text-muted px-3 text-xs">
                  {column}
                </TableHead>
              ))}
              <TableHead className="w-14" aria-label="Remove" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow key={rowIndex} className="border-border-default">
                {columns.map((column, columnIndex) => (
                  <TableCell key={column} className="p-2">
                    <Input
                      aria-label={`${column}, row ${rowIndex + 1}`}
                      value={row[columnIndex] ?? ""}
                      onChange={event => change(rowIndex, columnIndex, event.target.value)}
                      className={fieldClass}
                    />
                  </TableCell>
                ))}
                <TableCell className="p-2">
                  <LessonButton
                    aria-label={`Remove row ${rowIndex + 1}`}
                    className="px-3"
                    onClick={() => onChange({ rows: rows.filter((_, i) => i !== rowIndex) })}
                  >
                    <X />
                  </LessonButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div>
        <LessonButton onClick={() => onChange({ rows: [...rows, columns.map(() => "")] })}>
          <Plus />
          Add row
        </LessonButton>
      </div>
    </>
  );
};
