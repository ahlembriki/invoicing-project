'use client';

import { LoggerMain } from "@/components/administrative-tools/Logger/LoggerMain";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

interface LastActivitiesProps {
  userId?: number;
  className?: string;
}

export const LastActivities = ({ userId, className }: LastActivitiesProps) => {
    const { t: tSettings } = useTranslation('settings');


  return (
    <Card className={className}>
      <CardHeader className="pb-2 mx-auto w-fit text-center">
        <CardTitle className=" font-semibold">
        {tSettings('profile.last_activities.title')}
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
        {tSettings('profile.last_activities.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 pb-4 bg-transparent">
        <LoggerMain userId={userId} className="xl:col-span-6 h-[600px] m-0 w-full lg:mx-0 rounded-lg
          text-slate-950 shadow-sm dark:text-slate-50
          bg-white dark:bg-slate-950  border-slate-200 dark:border-slate-800`" />
      </CardContent>
    </Card>
  );
};
