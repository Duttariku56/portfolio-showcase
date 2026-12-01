import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function SettingsTabs({
  defaultValue,
  tabs,
}: {
  defaultValue: string;
  tabs: Array<{ value: string; label: string; content: ReactNode }>;
}) {
  return (
    <Tabs defaultValue={defaultValue} className="w-full">
      <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-[var(--admin-border)] bg-transparent p-0">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={cn(
              "rounded-none border-b-2 border-transparent bg-transparent px-0 pb-3 pt-1 text-sm font-medium text-[var(--admin-text-faint)] shadow-none",
              "data-[state=active]:border-[var(--admin-text)] data-[state=active]:bg-transparent data-[state=active]:text-[var(--admin-text)] data-[state=active]:shadow-none",
              "hover:text-[var(--admin-text-secondary)]",
            )}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="mt-8 space-y-10 focus-visible:outline-none"
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
