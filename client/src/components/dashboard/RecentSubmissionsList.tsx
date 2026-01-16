import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Submission {
  id: string;
  ticket_number: string;
  state_code: string;
  period_display: string;
  environment: string;
  status: string;
  quality_score: number | null;
  created_at: string;
}

interface RecentSubmissionsListProps {
  submissions: Submission[];
}

export function RecentSubmissionsList({
  submissions,
}: RecentSubmissionsListProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Recent Submissions</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <div className="divide-y divide-border">
          {submissions.length > 0 ? submissions.slice(0, 4).map(sub => (
            <Link key={sub.id} href={`/submissions/${sub.ticket_number}`}>
              <div className="px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors flex justify-between items-center group">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-xs group-hover:text-primary transition-colors truncate">
                      {sub.ticket_number}
                    </span>
                    <div className={`h-1.5 w-1.5 rounded-full ${
                      sub.environment === "P" || sub.environment === "Production" ? "bg-emerald-500" : "bg-amber-500"
                    }`} />
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {sub.period_display} &bull; {sub.environment === "P" || sub.environment === "Production" ? "P" : "T"}
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className={`text-[10px] px-1.5 py-0 ${
                    sub.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                    sub.status === 'processing' || sub.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                    sub.status === 'failed' ? 'bg-red-100 text-red-700' :
                    sub.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                    'bg-amber-100 text-amber-700'
                  }`}
                >
                  {sub.quality_score ? `${sub.quality_score}%` : sub.status}
                </Badge>
              </div>
            </Link>
          )) : (
            <div className="px-4 py-8 text-center text-muted-foreground">
              No submissions found
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-2 border-t">
        <Link href="/submissions" className="w-full">
          <Button variant="ghost" size="sm" className="w-full text-xs">View All</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
