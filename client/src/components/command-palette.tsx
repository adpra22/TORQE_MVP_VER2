import { useEffect, useState, useCallback } from "react";
import { Command } from "cmdk";
import { useLocation } from "wouter";
import {
  LayoutDashboard,
  FileStack,
  BarChart3,
  Settings,
  Plus,
  Bell,
  FileText,
  Search,
  Clock,
  ArrowRight,
} from "lucide-react";

// Mock recent submissions data
const recentSubmissions = [
  { id: "SUB-2024-001", name: "Q4 2024 Eligibility Submission", type: "ELG", date: "2024-12-15" },
  { id: "SUB-2024-002", name: "Q4 2024 Claims Submission", type: "CLT", date: "2024-12-14" },
  { id: "SUB-2024-003", name: "Q3 2024 MCR Submission", type: "MCR", date: "2024-12-10" },
  { id: "SUB-2024-004", name: "Q3 2024 Provider Submission", type: "PRV", date: "2024-12-08" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const runCommand = useCallback(
    (command: () => void) => {
      setOpen(false);
      setSearch("");
      command();
    },
    []
  );

  const navigateTo = useCallback(
    (path: string) => {
      runCommand(() => setLocation(path));
    },
    [runCommand, setLocation]
  );

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm animate-in fade-in-0 duration-200"
        onClick={() => {
          setOpen(false);
          setSearch("");
        }}
      />

      {/* Command Palette Modal */}
      <div className="fixed left-1/2 top-[20%] z-50 w-full max-w-xl -translate-x-1/2 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200">
        <Command
          className="rounded-xl border border-border bg-white shadow-2xl overflow-hidden"
          loop
        >
          {/* Search Input */}
          <div className="flex items-center border-b border-border px-4">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder="Type a command or search..."
              className="flex h-12 w-full bg-transparent py-3 px-3 text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[400px] overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              No results found.
            </Command.Empty>

            {/* Navigation Group */}
            <Command.Group heading="Navigation" className="px-2 py-1.5">
              <Command.Item
                value="dashboard home"
                onSelect={() => navigateTo("/")}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                  <LayoutDashboard className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">Dashboard</span>
                  <span className="text-xs text-muted-foreground">Overview and key metrics</span>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 group-aria-selected:opacity-100" />
              </Command.Item>

              <Command.Item
                value="submissions list"
                onSelect={() => navigateTo("/submissions")}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                  <FileStack className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">Submissions</span>
                  <span className="text-xs text-muted-foreground">View all submissions</span>
                </div>
              </Command.Item>

              <Command.Item
                value="analytics reports"
                onSelect={() => navigateTo("/analytics")}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-purple-50 text-purple-600">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">Analytics</span>
                  <span className="text-xs text-muted-foreground">Reports and data insights</span>
                </div>
              </Command.Item>

              <Command.Item
                value="admin settings configuration"
                onSelect={() => navigateTo("/admin")}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                  <Settings className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">Admin</span>
                  <span className="text-xs text-muted-foreground">System configuration</span>
                </div>
              </Command.Item>
            </Command.Group>

            {/* Recent Submissions Group */}
            <Command.Group heading="Recent Submissions" className="px-2 py-1.5">
              {recentSubmissions.map((submission) => (
                <Command.Item
                  key={submission.id}
                  value={`${submission.id} ${submission.name} ${submission.type}`}
                  onSelect={() => navigateTo(`/submissions/${submission.id}`)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-50 text-amber-600">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="font-medium">{submission.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {submission.id} - {submission.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {submission.date}
                  </div>
                </Command.Item>
              ))}
            </Command.Group>

            {/* Actions Group */}
            <Command.Group heading="Actions" className="px-2 py-1.5">
              <Command.Item
                value="new submission create upload"
                onSelect={() => navigateTo("/submissions/new")}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-50 text-green-600">
                  <Plus className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">New Submission</span>
                  <span className="text-xs text-muted-foreground">Create a new T-MSIS submission</span>
                </div>
              </Command.Item>

              <Command.Item
                value="alerts notifications view"
                onSelect={() => navigateTo("/admin/notifications")}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-600">
                  <Bell className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">View Alerts</span>
                  <span className="text-xs text-muted-foreground">Check notifications and alerts</span>
                </div>
              </Command.Item>
            </Command.Group>
          </Command.List>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border bg-slate-50 px-4 py-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono text-[10px]">↑</kbd>
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono text-[10px]">↓</kbd>
                <span>Navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>
                <span>Select</span>
              </span>
            </div>
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd>
              <span>Close</span>
            </span>
          </div>
        </Command>
      </div>
    </>
  );
}
