/**
 * InteractiveSandbox — §6.2
 *
 * Live inline mini-demo embedded directly on the landing page.
 * No login or backend needed — uses local component state and real @dnd-kit drag-and-drop.
 * Demonstrates the core value proposition ("drag activities to reorder, budget updates live").
 */

'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDroppable,
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Clock, MapPin, Sparkles, RefreshCw } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ActivityItem {
  id: string;
  title: string;
  time: string;
  location: string;
  cost: number;
  category: 'Food' | 'Sightseeing' | 'Transit' | 'Activity';
}

interface DemoDay {
  id: string;
  title: string;
  date: string;
  activities: ActivityItem[];
}

const INITIAL_DAYS: DemoDay[] = [
  {
    id: 'day-1',
    title: 'Day 1: Old Town & Coastal Views',
    date: 'Oct 12',
    activities: [
      {
        id: 'act-1',
        title: 'Morning Espresso & Pastéis de Nata at Manteigaria',
        time: '09:30',
        location: 'Chiado',
        cost: 12,
        category: 'Food',
      },
      {
        id: 'act-2',
        title: 'Tram 28 Historic Ride up to Alfama',
        time: '11:00',
        location: 'Martim Moniz',
        cost: 6,
        category: 'Transit',
      },
      {
        id: 'act-3',
        title: 'Explore Castelo de São Jorge & Ramparts',
        time: '14:00',
        location: 'Alfama',
        cost: 15,
        category: 'Sightseeing',
      },
    ],
  },
  {
    id: 'day-2',
    title: 'Day 2: Belém Culture & Sunset Cruise',
    date: 'Oct 13',
    activities: [
      {
        id: 'act-4',
        title: 'Jerónimos Monastery & Belém Tower',
        time: '10:30',
        location: 'Belém',
        cost: 18,
        category: 'Sightseeing',
      },
      {
        id: 'act-5',
        title: 'Tagus River Sunset Sailing Cruise',
        time: '17:30',
        location: 'Doca de Alcântara',
        cost: 45,
        category: 'Activity',
      },
    ],
  },
];

// Sortable item wrapper component
function SortableActivityCard({ activity, isOverlay }: { activity: ActivityItem; isOverlay?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: activity.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const categoryColors: Record<ActivityItem['category'], string> = {
    Food: 'bg-accent/15 text-accent-foreground border-accent/30',
    Sightseeing: 'bg-primary/10 text-primary border-primary/20',
    Transit: 'bg-secondary text-secondary-foreground border-border',
    Activity: 'bg-success/15 text-success border-success/30',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-xl border bg-card p-3.5 shadow-sm transition-all duration-micro flex items-center gap-3 ${
        isDragging ? 'opacity-30 border-dashed border-primary' : 'border-border hover:border-primary/50 hover:shadow-md'
      } ${isOverlay ? 'shadow-xl ring-2 ring-primary border-primary bg-surface' : ''}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag handle for ${activity.title}`}
        className="text-muted group-hover:text-foreground cursor-grab active:cursor-grabbing p-1 rounded hover:bg-secondary focus-visible:outline-none shrink-0"
      >
        <GripVertical size={16} />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-xs font-semibold text-foreground truncate">{activity.title}</h4>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium border ${categoryColors[activity.category]}`}>
            {activity.category}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock size={11} /> {activity.time}
          </span>
          <span className="flex items-center gap-1 truncate">
            <MapPin size={11} /> {activity.location}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <span className="text-xs font-mono font-semibold text-foreground">${activity.cost}</span>
      </div>
    </div>
  );
}

// Droppable day container
function DemoDayColumn({ day, activities }: { day: DemoDay; activities: ActivityItem[] }) {
  const { setNodeRef } = useDroppable({ id: day.id });
  const dayTotal = activities.reduce((sum, a) => sum + a.cost, 0);

  return (
    <div
      ref={setNodeRef}
      className="rounded-2xl border border-border bg-background p-4 flex flex-col gap-3 flex-1 min-w-[280px]"
    >
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div>
          <h3 className="font-heading text-sm font-bold text-foreground">{day.title}</h3>
          <span className="text-[11px] text-muted-foreground">{day.date} &middot; {activities.length} stops</span>
        </div>
        <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
          ${dayTotal}
        </span>
      </div>

      <SortableContext items={activities.map((a) => a.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2 min-h-[160px]">
          {activities.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border/80 p-6 text-center text-xs text-muted">
              Drop activities here
            </div>
          ) : (
            activities.map((act) => <SortableActivityCard key={act.id} activity={act} />)
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export function InteractiveSandbox() {
  const reducedMotion = useReducedMotion();
  const [days, setDays] = useState<DemoDay[]>(INITIAL_DAYS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [interacted, setInteracted] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const totalCost = days.reduce(
    (acc, day) => acc + day.activities.reduce((sum, a) => sum + a.cost, 0),
    0
  );

  function findDayOfActivity(id: string): string | null {
    for (const day of days) {
      if (day.activities.some((a) => a.id === id)) return day.id;
    }
    return null;
  }

  function handleDragStart(event: DragStartEvent) {
    if (reducedMotion) return;
    setActiveId(event.active.id as string);
    setInteracted(true);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeIdStr = active.id as string;
    const overIdStr = over.id as string;

    const sourceDayId = findDayOfActivity(activeIdStr);
    let targetDayId = findDayOfActivity(overIdStr);

    // Over could be a day container directly
    if (!targetDayId && days.some((d) => d.id === overIdStr)) {
      targetDayId = overIdStr;
    }

    if (!sourceDayId || !targetDayId) return;

    setDays((prevDays) => {
      const newDays = prevDays.map((d) => ({ ...d, activities: [...d.activities] }));
      const sourceDay = newDays.find((d) => d.id === sourceDayId)!;
      const targetDay = newDays.find((d) => d.id === targetDayId)!;

      const sourceIndex = sourceDay.activities.findIndex((a) => a.id === activeIdStr);

      if (sourceDayId === targetDayId) {
        // Reordering within same day
        const targetIndex = targetDay.activities.findIndex((a) => a.id === overIdStr);
        if (sourceIndex !== -1 && targetIndex !== -1 && sourceIndex !== targetIndex) {
          sourceDay.activities = arrayMove(sourceDay.activities, sourceIndex, targetIndex);
        }
      } else {
        // Moving to another day
        const [movedItem] = sourceDay.activities.splice(sourceIndex, 1);
        const targetIndex = targetDay.activities.findIndex((a) => a.id === overIdStr);
        if (targetIndex !== -1) {
          targetDay.activities.splice(targetIndex, 0, movedItem);
        } else {
          targetDay.activities.push(movedItem);
        }
      }

      return newDays;
    });
  }

  function handleReset() {
    setDays(INITIAL_DAYS);
    setInteracted(false);
  }

  const activeActivity = activeId
    ? days.flatMap((d) => d.activities).find((a) => a.id === activeId)
    : null;

  return (
    <section className="bg-background py-24" aria-label="Interactive demo sandbox">
      <div className="container-page max-w-5xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
            <Sparkles size={13} />
            Try it yourself
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Interactive Live Sandbox
          </h2>
          <p className="text-muted-foreground text-lg">
            Drag any activity card below to reorder or move it between days. Watch total budget rollup update automatically.
          </p>
        </div>

        {/* Demo Sandbox Box */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-border">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 rounded-full bg-success animate-pulse" />
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Lisbon 3-Day Explorer Itinerary
                </h3>
                <p className="text-xs text-muted-foreground">
                  {interacted ? 'Changes reflected in real-time!' : 'Click & drag handles to move stops between days.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 self-end sm:self-auto">
              <div className="text-right">
                <span className="text-xs text-muted-foreground block">Estimated Budget</span>
                <span className="font-heading text-lg font-bold text-foreground">${totalCost}</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground border border-border rounded-lg px-2.5 py-1.5 hover:bg-secondary transition-colors"
                title="Reset demo"
              >
                <RefreshCw size={13} />
                Reset
              </button>
            </div>
          </div>

          {/* Drag and Drop Canvas */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="grid md:grid-cols-2 gap-6 items-start">
              {days.map((day) => (
                <DemoDayColumn key={day.id} day={day} activities={day.activities} />
              ))}
            </div>

            <DragOverlay>
              {activeActivity ? <SortableActivityCard activity={activeActivity} isOverlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </section>
  );
}
