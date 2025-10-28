import React from "react";
import { useEvents } from "../hooks/useEvents";
import Card from "../components/ui/Card";

export default function CalendarPage() {
  const { reminders } = useEvents();

  // Simple monthly list view (expand later to calendar UI)
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Calendario</h2>
      <div className="grid grid-cols-1 gap-4">
        {reminders?.length ? reminders.map(r => (
          <Card key={r.id} title={`${r.receiver_name} — ${r.event_type}`}>
            <div className="text-sm text-gray-700">{new Date(r.event_date).toLocaleDateString()}</div>
            <div className="text-xs text-gray-500">Recordatorio: {r.reminder_offset_days} días antes • Canal: {r.channel}</div>
          </Card>
        )) : <p className="text-sm text-gray-500">No hay recordatorios programados para los próximos 30 días.</p>}
      </div>
    </div>
  );
}
