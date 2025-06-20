import { Film } from "lucide-react";
import { CardHeader, CardTitle } from "@/components/ui/card";

export function PageHeader() {
  return (
    <CardHeader className="relative overflow-hidden">
      <div className="absolute inset-0 opacity-20"></div>
      <CardTitle className="text-center text-3xl font-bold text-gradient relative z-10 flex items-center justify-center gap-2">
        <Film className="w-8 h-8" />
        Cinema Room Management
      </CardTitle>
      <p className="text-center text-muted-foreground mt-2">
        Manage your cinema rooms and their seating arrangements
      </p>
    </CardHeader>
  );
}