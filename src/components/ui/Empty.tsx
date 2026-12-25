import { Inbox } from "lucide-react";
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel text-center">
      <Inbox className="mx-auto mb-3 text-accent" />
      {children}
    </div>
  );
}
