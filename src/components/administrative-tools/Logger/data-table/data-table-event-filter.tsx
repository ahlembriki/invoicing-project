import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useLoggerActions } from './ActionsContext';
import { DataTableNoContextFacetedFilter } from '@/components/common/data-table/DataTableNoContextFacetedFilter';
import { EVENT_TYPE } from '@/types/enums/event-types';
import { FIRM_EVENT_TYPE } from '@/types/enums/firm-event-types';

interface DataTableEventFilterProps {
  className?: string;
  globalFilter?:'user'|'firm'|'global';
}

export function DataTableEventFilter({ className ,  globalFilter='global'}: DataTableEventFilterProps) {
  const { setEvents, events } = useLoggerActions();
  const { t: tLogger } = useTranslation('logger');
  const event = globalFilter==='firm' ? FIRM_EVENT_TYPE : EVENT_TYPE;

  return (
    <DataTableNoContextFacetedFilter
      className={cn(className)}
      title={tLogger('common.attributes.event')}
      options={Object.values(event).map((value) => ({
        label: tLogger(`event_names.${value}`),
        value
      }))}
      selectedValues={events}
      onOptionClick={(selectedOptions) => {
        setEvents?.(selectedOptions.map((option) => option.value));
      }}
    />
  );
}
