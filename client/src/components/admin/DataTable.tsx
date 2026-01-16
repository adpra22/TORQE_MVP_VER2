import { ReactNode, useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  id: string;
  header: string | ReactNode;
  accessor: keyof T | ((row: T) => ReactNode);
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
}

export type SortDirection = "asc" | "desc" | null;

export interface SortState {
  column: string | null;
  direction: SortDirection;
}

interface DataTableProps<T extends { id: string | number }> {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
  selectable?: boolean;
  selectedRows?: Set<string | number>;
  onSelectionChange?: (selected: Set<string | number>) => void;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
  sortState?: SortState;
  onSortChange?: (state: SortState) => void;
  footer?: ReactNode;
  emptyState?: ReactNode;
  loading?: boolean;
}

/**
 * Reusable data table component with pagination, sorting, and row selection.
 *
 * @example
 * <DataTable
 *   columns={[
 *     { id: "name", header: "Name", accessor: "name", sortable: true },
 *     { id: "status", header: "Status", accessor: (row) => <Badge>{row.status}</Badge> },
 *   ]}
 *   data={users}
 *   selectable
 *   pageSize={20}
 *   onRowClick={(row) => openDetail(row)}
 * />
 */
export function DataTable<T extends { id: string | number }>({
  columns,
  data,
  pageSize = 20,
  selectable = false,
  selectedRows = new Set(),
  onSelectionChange,
  onRowClick,
  rowClassName,
  sortState,
  onSortChange,
  footer,
  emptyState,
  loading = false,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);

  // Internal sort state if not controlled
  const [internalSort, setInternalSort] = useState<SortState>({
    column: null,
    direction: null,
  });

  const sort = sortState ?? internalSort;
  const setSort = onSortChange ?? setInternalSort;

  // Handle sorting
  const handleSort = (columnId: string) => {
    if (sort.column === columnId) {
      if (sort.direction === "asc") {
        setSort({ column: columnId, direction: "desc" });
      } else if (sort.direction === "desc") {
        setSort({ column: null, direction: null });
      }
    } else {
      setSort({ column: columnId, direction: "asc" });
    }
    setCurrentPage(1);
  };

  // Get sort icon
  const getSortIcon = (columnId: string) => {
    if (sort.column !== columnId) {
      return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />;
    }
    if (sort.direction === "asc") {
      return <ArrowUp className="h-3 w-3 ml-1" />;
    }
    return <ArrowDown className="h-3 w-3 ml-1" />;
  };

  // Pagination
  const totalPages = Math.ceil(data.length / pageSize);
  const paginatedData = useMemo(() => {
    return data.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [data, currentPage, pageSize]);

  // Selection helpers
  const allVisibleSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.has(row.id));
  const someVisibleSelected = paginatedData.some((row) =>
    selectedRows.has(row.id)
  );

  const toggleSelectAll = () => {
    if (!onSelectionChange) return;
    const newSelected = new Set(selectedRows);
    if (allVisibleSelected) {
      paginatedData.forEach((row) => newSelected.delete(row.id));
    } else {
      paginatedData.forEach((row) => newSelected.add(row.id));
    }
    onSelectionChange(newSelected);
  };

  const toggleRowSelect = (id: string | number) => {
    if (!onSelectionChange) return;
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    onSelectionChange(newSelected);
  };

  // Get cell value
  const getCellValue = (row: T, column: Column<T>): ReactNode => {
    if (typeof column.accessor === "function") {
      return column.accessor(row);
    }
    return row[column.accessor] as ReactNode;
  };

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {selectable && (
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                    className={
                      someVisibleSelected && !allVisibleSelected
                        ? "opacity-50"
                        : ""
                    }
                  />
                </TableHead>
              )}
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(column.headerClassName)}
                >
                  {column.sortable ? (
                    <button
                      className="flex items-center hover:text-foreground transition-colors"
                      onClick={() => handleSort(column.id)}
                    >
                      {column.header}
                      {getSortIcon(column.id)}
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="h-32 text-center text-muted-foreground"
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : paginatedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="h-32 text-center text-muted-foreground"
                >
                  {emptyState ?? "No data found."}
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    onRowClick && "cursor-pointer hover:bg-muted/30",
                    selectedRows.has(row.id) && "bg-primary/5",
                    rowClassName?.(row)
                  )}
                  onClick={(e) => {
                    // Don't trigger row click if clicking checkbox
                    const target = e.target as HTMLElement;
                    if (
                      target.closest('button') ||
                      target.closest('[role="checkbox"]') ||
                      target.closest('[role="switch"]')
                    ) {
                      return;
                    }
                    onRowClick?.(row);
                  }}
                >
                  {selectable && (
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedRows.has(row.id)}
                        onCheckedChange={() => toggleRowSelect(row.id)}
                        aria-label={`Select row ${row.id}`}
                      />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell key={column.id} className={cn(column.className)}>
                      {getCellValue(row, column)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <CardFooter className="border-t p-4 flex items-center justify-between">
        {footer ?? (
          <>
            <div className="text-sm text-muted-foreground">
              {selectedRows.size > 0 ? (
                <span className="text-primary font-medium">
                  {selectedRows.size} selected
                </span>
              ) : (
                <>
                  Showing {(currentPage - 1) * pageSize + 1}
                  {" - "}
                  {Math.min(currentPage * pageSize, data.length)} of{" "}
                  {data.length.toLocaleString()}
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <div className="text-sm text-muted-foreground px-3">
                Page {currentPage} of {totalPages || 1}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage >= totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

export default DataTable;
