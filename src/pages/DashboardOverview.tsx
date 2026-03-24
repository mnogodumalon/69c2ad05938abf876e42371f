import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Reiseplanung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate, formatCurrency } from '@/lib/formatters';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { ReiseplanungDialog } from '@/components/dialogs/ReiseplanungDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  IconAlertCircle,
  IconPlus,
  IconPencil,
  IconTrash,
  IconMapPin,
  IconCalendar,
  IconCoin,
  IconPlaneDeparture,
  IconPlaneArrival,
  IconBeach,
  IconBuildingSkyscraper,
  IconMountain,
  IconRoute,
  IconNotes,
} from '@tabler/icons-react';
import { parseISO, isAfter, isBefore, isToday, differenceInDays } from 'date-fns';

function getTripIcon(reiseart?: string) {
  switch (reiseart) {
    case 'strandurlaub': return <IconBeach size={16} className="shrink-0" />;
    case 'staedtereise': return <IconBuildingSkyscraper size={16} className="shrink-0" />;
    case 'wanderurlaub': return <IconMountain size={16} className="shrink-0" />;
    case 'rundreise': return <IconRoute size={16} className="shrink-0" />;
    default: return <IconPlaneDeparture size={16} className="shrink-0" />;
  }
}

function getTripColor(reiseart?: string): string {
  switch (reiseart) {
    case 'strandurlaub': return 'bg-amber-50 border-amber-200 text-amber-700';
    case 'staedtereise': return 'bg-violet-50 border-violet-200 text-violet-700';
    case 'wanderurlaub': return 'bg-emerald-50 border-emerald-200 text-emerald-700';
    case 'rundreise': return 'bg-sky-50 border-sky-200 text-sky-700';
    default: return 'bg-primary/5 border-primary/20 text-primary';
  }
}

function getTripStatus(trip: Reiseplanung): { label: string; color: string } {
  const today = new Date();
  const departure = trip.fields.abreisedatum ? parseISO(trip.fields.abreisedatum) : null;
  const returnDate = trip.fields.rueckreisedatum ? parseISO(trip.fields.rueckreisedatum) : null;

  if (departure && returnDate) {
    if (isBefore(today, departure)) {
      const days = differenceInDays(departure, today);
      if (days === 0) return { label: 'Heute!', color: 'bg-green-100 text-green-700 border-green-200' };
      if (days <= 7) return { label: `In ${days} Tag${days === 1 ? '' : 'en'}`, color: 'bg-amber-100 text-amber-700 border-amber-200' };
      return { label: `In ${days} Tagen`, color: 'bg-blue-100 text-blue-700 border-blue-200' };
    }
    if (isAfter(today, returnDate)) {
      return { label: 'Abgeschlossen', color: 'bg-gray-100 text-gray-600 border-gray-200' };
    }
    if ((isToday(departure) || isAfter(today, departure)) && (isToday(returnDate) || isBefore(today, returnDate))) {
      return { label: 'Aktuelle Reise', color: 'bg-green-100 text-green-700 border-green-200' };
    }
  }
  if (departure && !returnDate) {
    if (isBefore(today, departure)) {
      const days = differenceInDays(departure, today);
      return { label: `In ${days} Tagen`, color: 'bg-blue-100 text-blue-700 border-blue-200' };
    }
  }
  return { label: 'Geplant', color: 'bg-muted text-muted-foreground border-border' };
}

function TripCard({
  trip,
  onEdit,
  onDelete,
}: {
  trip: Reiseplanung;
  onEdit: (trip: Reiseplanung) => void;
  onDelete: (trip: Reiseplanung) => void;
}) {
  const status = getTripStatus(trip);
  const reiseart = trip.fields.reiseart?.key;
  const badgeColor = getTripColor(reiseart);
  const budgetDiff =
    trip.fields.tatsaechliche_kosten != null && trip.fields.geplantes_budget != null
      ? trip.fields.tatsaechliche_kosten - trip.fields.geplantes_budget
      : null;

  const duration =
    trip.fields.abreisedatum && trip.fields.rueckreisedatum
      ? differenceInDays(parseISO(trip.fields.rueckreisedatum), parseISO(trip.fields.abreisedatum))
      : null;

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-foreground text-base truncate">
              {trip.fields.reiseziel || 'Unbekanntes Ziel'}
            </h3>
            {trip.fields.land && (
              <div className="flex items-center gap-1 mt-0.5">
                <IconMapPin size={13} className="text-muted-foreground shrink-0" />
                <span className="text-sm text-muted-foreground truncate">{trip.fields.land}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onEdit(trip)}
            >
              <IconPencil size={14} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={() => onDelete(trip)}
            >
              <IconTrash size={14} />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium border ${status.color}`}>
            {status.label}
          </span>
          {trip.fields.reiseart && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium border ${badgeColor}`}>
              {getTripIcon(reiseart)}
              {trip.fields.reiseart.label}
            </span>
          )}
          {duration !== null && duration >= 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium border bg-secondary text-secondary-foreground border-border">
              {duration} Nacht{duration !== 1 ? 'e' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Dates row */}
      <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          <IconCalendar size={13} className="text-muted-foreground shrink-0" />
          <span className="text-xs text-muted-foreground">
            {trip.fields.abreisedatum ? formatDate(trip.fields.abreisedatum) : '—'}
            {trip.fields.rueckreisedatum ? ` → ${formatDate(trip.fields.rueckreisedatum)}` : ''}
          </span>
        </div>
        {trip.fields.unterkunft && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground truncate max-w-[120px]">{trip.fields.unterkunft}</span>
          </div>
        )}
      </div>

      {/* Budget row */}
      {(trip.fields.geplantes_budget != null || trip.fields.tatsaechliche_kosten != null) && (
        <div className="px-4 py-2.5 flex items-center justify-between gap-2 flex-wrap">
          {trip.fields.geplantes_budget != null && (
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Budget</p>
              <p className="text-sm font-semibold text-foreground">{formatCurrency(trip.fields.geplantes_budget)}</p>
            </div>
          )}
          {trip.fields.tatsaechliche_kosten != null && (
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Tatsächlich</p>
              <p className={`text-sm font-semibold ${budgetDiff != null && budgetDiff > 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                {formatCurrency(trip.fields.tatsaechliche_kosten)}
              </p>
            </div>
          )}
          {budgetDiff !== null && (
            <div className="text-right ml-auto">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Differenz</p>
              <p className={`text-sm font-semibold ${budgetDiff > 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                {budgetDiff > 0 ? '+' : ''}{formatCurrency(budgetDiff)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      {trip.fields.notizen && (
        <div className="px-4 pb-3 flex items-start gap-1.5">
          <IconNotes size={13} className="text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground line-clamp-2">{trip.fields.notizen}</p>
        </div>
      )}
    </div>
  );
}

export default function DashboardOverview() {
  const { reiseplanung, loading, error, fetchAll } = useDashboardData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<Reiseplanung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Reiseplanung | null>(null);
  const [filterKey, setFilterKey] = useState<string>('alle');

  const today = new Date();

  const { upcoming, active, past, stats } = useMemo(() => {
    const sorted = [...reiseplanung].sort((a, b) => {
      const da = a.fields.abreisedatum ?? '';
      const db = b.fields.abreisedatum ?? '';
      return da.localeCompare(db);
    });

    const upcomingList: Reiseplanung[] = [];
    const activeList: Reiseplanung[] = [];
    const pastList: Reiseplanung[] = [];

    for (const trip of sorted) {
      const dep = trip.fields.abreisedatum ? parseISO(trip.fields.abreisedatum) : null;
      const ret = trip.fields.rueckreisedatum ? parseISO(trip.fields.rueckreisedatum) : null;

      if (dep && ret) {
        if (isAfter(today, ret)) {
          pastList.push(trip);
        } else if ((isToday(dep) || isAfter(today, dep)) && (isToday(ret) || isBefore(today, ret))) {
          activeList.push(trip);
        } else {
          upcomingList.push(trip);
        }
      } else if (dep) {
        if (isBefore(dep, today) && !isToday(dep)) {
          pastList.push(trip);
        } else {
          upcomingList.push(trip);
        }
      } else {
        upcomingList.push(trip);
      }
    }

    const totalBudget = reiseplanung.reduce((s, t) => s + (t.fields.geplantes_budget ?? 0), 0);
    const nextTrip = upcomingList[0];
    const daysToNext = nextTrip?.fields.abreisedatum
      ? differenceInDays(parseISO(nextTrip.fields.abreisedatum), today)
      : null;

    return {
      upcoming: upcomingList,
      active: activeList,
      past: pastList,
      stats: { totalBudget, daysToNext, nextTrip },
    };
  }, [reiseplanung]);

  const filteredUpcoming = useMemo(() => {
    if (filterKey === 'alle') return upcoming;
    return upcoming.filter((t) => t.fields.reiseart?.key === filterKey);
  }, [upcoming, filterKey]);

  const filteredPast = useMemo(() => {
    if (filterKey === 'alle') return past;
    return past.filter((t) => t.fields.reiseart?.key === filterKey);
  }, [past, filterKey]);

  const handleEdit = (trip: Reiseplanung) => {
    setEditRecord(trip);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteReiseplanungEntry(deleteTarget.record_id);
    fetchAll();
    setDeleteTarget(null);
  };

  const travelTypes = useMemo(() => {
    const keys = new Set(reiseplanung.map((t) => t.fields.reiseart?.key).filter(Boolean));
    return Array.from(keys) as string[];
  }, [reiseplanung]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Meine Reisen</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {reiseplanung.length} Reise{reiseplanung.length !== 1 ? 'n' : ''} geplant
          </p>
        </div>
        <Button
          onClick={() => { setEditRecord(null); setDialogOpen(true); }}
          className="gap-2 shrink-0"
        >
          <IconPlus size={16} />
          Neue Reise
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Geplante Reisen"
          value={String(upcoming.length + active.length)}
          description={active.length > 0 ? `${active.length} aktiv` : 'Bevorstehend'}
          icon={<IconPlaneDeparture size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Vergangene Reisen"
          value={String(past.length)}
          description="Abgeschlossen"
          icon={<IconPlaneArrival size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Gesamtbudget"
          value={formatCurrency(stats.totalBudget)}
          description="Alle Reisen"
          icon={<IconCoin size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Nächste Reise"
          value={stats.daysToNext !== null ? `${stats.daysToNext} Tage` : '—'}
          description={stats.nextTrip?.fields.reiseziel ?? 'Keine geplant'}
          icon={<IconCalendar size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Filter bar */}
      {travelTypes.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground">Filtern:</span>
          <button
            onClick={() => setFilterKey('alle')}
            className={`px-3 py-1 rounded-xl text-sm font-medium transition-colors ${
              filterKey === 'alle'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/70'
            }`}
          >
            Alle
          </button>
          {travelTypes.map((key) => {
            const label = reiseplanung.find((t) => t.fields.reiseart?.key === key)?.fields.reiseart?.label ?? key;
            return (
              <button
                key={key}
                onClick={() => setFilterKey(key === filterKey ? 'alle' : key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-sm font-medium transition-colors ${
                  filterKey === key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
              >
                {getTripIcon(key)}
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Active trips */}
      {active.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Aktuelle Reise</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {active.map((trip) => (
              <TripCard key={trip.record_id} trip={trip} onEdit={handleEdit} onDelete={setDeleteTarget} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming trips */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            Bevorstehende Reisen
            {filteredUpcoming.length > 0 && (
              <Badge variant="secondary" className="ml-2 text-xs font-medium">{filteredUpcoming.length}</Badge>
            )}
          </h2>
        </div>
        {filteredUpcoming.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-border cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-colors"
            onClick={() => { setEditRecord(null); setDialogOpen(true); }}
          >
            <IconPlaneDeparture size={40} className="text-muted-foreground mb-3" stroke={1.5} />
            <p className="text-sm font-medium text-muted-foreground">Noch keine Reisen geplant</p>
            <p className="text-xs text-muted-foreground mt-1">Klicken, um eine neue Reise hinzuzufügen</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUpcoming.map((trip) => (
              <TripCard key={trip.record_id} trip={trip} onEdit={handleEdit} onDelete={setDeleteTarget} />
            ))}
          </div>
        )}
      </section>

      {/* Past trips */}
      {filteredPast.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">
            Vergangene Reisen
            <Badge variant="secondary" className="ml-2 text-xs font-medium">{filteredPast.length}</Badge>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...filteredPast].reverse().map((trip) => (
              <TripCard key={trip.record_id} trip={trip} onEdit={handleEdit} onDelete={setDeleteTarget} />
            ))}
          </div>
        </section>
      )}

      {/* Dialog */}
      <ReiseplanungDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={async (fields) => {
          if (editRecord) {
            await LivingAppsService.updateReiseplanungEntry(editRecord.record_id, fields);
          } else {
            await LivingAppsService.createReiseplanungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Reiseplanung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Reiseplanung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Reise löschen"
        description={`Soll die Reise nach ${deleteTarget?.fields.reiseziel ?? 'diesem Ziel'} wirklich gelöscht werden?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
