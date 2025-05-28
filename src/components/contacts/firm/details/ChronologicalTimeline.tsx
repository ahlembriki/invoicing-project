import React from 'react';
import {
  Timeline,
  TimelineItem,
  TimelineConnector,
  TimelineHeader,
  TimelineTitle,
  TimelineIcon,
  TimelineDescription,
  TimelineContent,
  TimelineTime
} from '@/components/ui/timeline';
import { cn } from '@/lib/utils';

// export type TimelineData = (typeof timelineData)[number];

export interface TimelineElement {
  id: number;
  title: string;
  date: string;
  description: string;
}
interface ChronologicalTimelineProps {
  className?: string;
  items: TimelineElement[];
}
export const ChronologicalTimeline = ({ className,items }: ChronologicalTimelineProps) => {
 
  return (
    <Timeline className={cn(className)}>
      <TimelineItem>
        <TimelineConnector />
        <TimelineHeader>
          <TimelineTime>{items[0].date}</TimelineTime>
          <TimelineIcon />
          <TimelineTitle>{items[0].title}</TimelineTitle>
        </TimelineHeader>
        <TimelineContent>
          <TimelineDescription>{items[0].description}</TimelineDescription>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineConnector />
        <TimelineHeader>
          <TimelineTime>{items[1].date}</TimelineTime>
          <TimelineIcon />
          <TimelineTitle>{items[1].title}</TimelineTitle>
        </TimelineHeader>
        <TimelineContent>
          <TimelineDescription>{items[1].description}</TimelineDescription>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineHeader>
          <TimelineTime>{items[2].date}</TimelineTime>
          <TimelineIcon />
          <TimelineTitle>{items[2].title}</TimelineTitle>
        </TimelineHeader>
        <TimelineContent>
          <TimelineDescription>{items[2].description}</TimelineDescription>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  );
};
