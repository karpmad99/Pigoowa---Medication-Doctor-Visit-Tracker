import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { SampleDataPrompt } from '@/features/dashboard/components/SampleDataPrompt';
import { StockPanel } from '@/features/dashboard/components/StockPanel';
import { TodayDosesPanel } from '@/features/dashboard/components/TodayDosesPanel';
import { UpcomingAppointmentsPanel } from '@/features/dashboard/components/UpcomingAppointmentsPanel';
import { useDoseLogs } from '@/features/doses/hooks/useDoseLogs';
import { useMedications } from '@/features/medications/hooks/useMedications';
import { useStockEvents } from '@/features/stock/hooks/useStockEvents';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useServices } from '@/hooks/useServices';
import { EARLIEST_LOCAL_DATE, LATEST_LOCAL_DATE } from '@/utils/date';
import { getLocalDateInZone } from '@/utils/timeZone';
import { t } from '@/i18n/translate';

/**
 * The start screen: today's doses, the next appointments and the stock summary. Each panel has
 * its own loading, error and empty states, so one failing read never blanks the page. Doses and
 * stock share one read of the medications and the intake records, so marking a dose updates the
 * counts and the stock estimate together; appointments are read separately.
 */
export function DashboardPage() {
  // Loading the sample data changes the key, which remounts the content and reads everything again.
  const [dataVersion, setDataVersion] = useState(0);
  return (
    <DashboardContent
      key={dataVersion}
      onSampleDataLoaded={() => {
        setDataVersion((version) => version + 1);
      }}
    />
  );
}

function DashboardContent({ onSampleDataLoaded }: { onSampleDataLoaded: () => void }) {
  usePageTitle(null);
  const { clock, timeZone } = useServices();
  const today = getLocalDateInZone(clock.now(), timeZone);
  const medications = useMedications();
  const doseLogs = useDoseLogs(EARLIEST_LOCAL_DATE, LATEST_LOCAL_DATE, { keepDataOnReload: true });
  // The stock estimate also adds the refills and subtracts the waste recorded since the count.
  const stockEvents = useStockEvents({ keepDataOnReload: true });
  const reloadDoseData = () => {
    medications.reload();
    doseLogs.reload();
    stockEvents.reload();
  };

  return (
    <>
      <PageHeader
        title={t('Pulpit')}
        description={t('Dzisiejsze dawki, najbliższe wizyty i zapasy leków.')}
      />
      <div className="space-y-10">
        <SampleDataPrompt
          medicationsEmpty={medications.data?.length === 0}
          onLoaded={onSampleDataLoaded}
        />
        <TodayDosesPanel
          medications={medications}
          doseLogs={doseLogs}
          today={today}
          timeZone={timeZone}
          onRetry={reloadDoseData}
        />
        <div className="grid gap-10 md:grid-cols-2">
          <UpcomingAppointmentsPanel />
          <StockPanel
            medications={medications}
            doseLogs={doseLogs}
            stockEvents={stockEvents}
            today={today}
            timeZone={timeZone}
            onRetry={reloadDoseData}
          />
        </div>
      </div>
    </>
  );
}
