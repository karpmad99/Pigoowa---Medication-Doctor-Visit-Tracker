import { describe, expect, it, vi } from 'vitest';
import { makeAppointment, makeDoseLog, makeMedication, makeStockEvent } from '@/test/fixtures';
import { createTestServices } from '@/test/services';
import { asLocalDate, asLocalTime, asTimestamp } from '@/utils/date';
import { createChangeBus, withChangeNotification } from './changeNotification';
import { RepositoryError } from './errors';

function setup() {
  const services = createTestServices();
  const bus = createChangeBus();
  const listener = vi.fn();
  bus.subscribe(listener);
  return { repositories: withChangeNotification(services.repositories, bus), listener, bus };
}

describe('withChangeNotification', () => {
  it('announces every kind of successful write, and only after it finished', async () => {
    const { repositories, listener } = setup();

    await repositories.medications.create(makeMedication());
    await repositories.medications.update(makeMedication({ name: 'Nowa nazwa' }));
    await repositories.doseLogs.upsert(makeDoseLog());
    await repositories.doseLogs.remove({
      medicationId: 'med-1',
      date: asLocalDate('2026-10-15'),
      time: asLocalTime('08:00'),
    });
    await repositories.appointments.create(makeAppointment());
    await repositories.appointments.update(makeAppointment({ doctorName: 'dr Inny' }));
    await repositories.appointments.remove('appt-1');
    await repositories.stockEvents.append(makeStockEvent());
    await repositories.stockEvents.reverse('ev-1', asTimestamp('2026-10-16T08:00:00Z'));
    await repositories.medications.remove('med-1');

    expect(listener).toHaveBeenCalledTimes(10);
  });

  it('stays quiet for reads', async () => {
    const { repositories, listener } = setup();
    await repositories.medications.create(makeMedication());
    listener.mockClear();

    await repositories.medications.list();
    await repositories.medications.get('med-1');
    await repositories.doseLogs.listByDateRange(
      asLocalDate('2026-10-01'),
      asLocalDate('2026-10-31'),
    );
    await repositories.doseLogs.countForMedication('med-1');
    await repositories.appointments.list();
    await repositories.stockEvents.list();
    await repositories.stockEvents.listForMedication('med-1');
    await repositories.stockEvents.countForMedication('med-1');

    expect(listener).not.toHaveBeenCalled();
  });

  it('stays quiet when the write fails, and still fails the same way', async () => {
    const { repositories, listener } = setup();
    await expect(repositories.medications.update(makeMedication())).rejects.toBeInstanceOf(
      RepositoryError,
    );
    expect(listener).not.toHaveBeenCalled();
  });

  it('returns what the repository returned', async () => {
    const { repositories } = setup();
    const created = await repositories.medications.create(makeMedication());
    expect(created).toEqual(makeMedication());
  });
});

describe('the application services', () => {
  it('announce writes made through their repositories on `changes`', async () => {
    const services = createTestServices();
    const listener = vi.fn();
    services.changes.subscribe(listener);

    await services.repositories.medications.create(makeMedication());
    expect(listener).toHaveBeenCalledOnce();

    await services.repositories.medications.list();
    expect(listener).toHaveBeenCalledOnce();
  });

  it('announce loading and resetting the demonstration data', async () => {
    const services = createTestServices();
    const listener = vi.fn();
    services.changes.subscribe(listener);

    await services.demoData.loadDemoData();
    await services.demoData.resetDemoData();

    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('createChangeBus', () => {
  it('stops telling a listener that unsubscribed', () => {
    const bus = createChangeBus();
    const listener = vi.fn();
    const unsubscribe = bus.subscribe(listener);
    bus.emit();
    unsubscribe();
    bus.emit();
    expect(listener).toHaveBeenCalledOnce();
  });
});
