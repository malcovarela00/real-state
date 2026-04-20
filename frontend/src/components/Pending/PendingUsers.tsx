import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const PendingUsers = () => (
  <div className="overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-soft)]">
    <Table>
      <TableHeader className="bg-muted/40">
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Full Name
          </TableHead>
          <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Email
          </TableHead>
          <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Role
          </TableHead>
          <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Status
          </TableHead>
          <TableHead className="h-11">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 5 }).map((_, index) => (
          <TableRow key={index} className="border-b last:border-b-0">
            <TableCell className="py-3.5">
              <Skeleton className="h-4 w-32" />
            </TableCell>
            <TableCell className="py-3.5">
              <Skeleton className="h-4 w-40" />
            </TableCell>
            <TableCell className="py-3.5">
              <Skeleton className="h-5 w-20 rounded-full" />
            </TableCell>
            <TableCell className="py-3.5">
              <div className="flex items-center gap-2">
                <Skeleton className="size-2 rounded-full" />
                <Skeleton className="h-4 w-12" />
              </div>
            </TableCell>
            <TableCell className="py-3.5">
              <div className="flex justify-end">
                <Skeleton className="size-8 rounded-md" />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
)

export default PendingUsers
