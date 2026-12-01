"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ReactNode } from "react";

export function PageTabs({
  overview,
  sources,
  sourceCount,
}: {
  overview: ReactNode;
  sources: ReactNode;
  sourceCount: number;
}) {
  return (
    <Tabs defaultValue="overview">
      <TabsList variant="line" className="h-10 w-full justify-start gap-4 border-b border-white/10 sm:w-fit">
        <TabsTrigger value="overview" className="after:!bg-primary">
          Overview
        </TabsTrigger>
        <TabsTrigger value="sources" className="after:!bg-primary">
          Sources ({sourceCount})
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="mt-4 flex flex-col gap-4">
        {overview}
      </TabsContent>
      <TabsContent value="sources" className="mt-4">
        {sources}
      </TabsContent>
    </Tabs>
  );
}
