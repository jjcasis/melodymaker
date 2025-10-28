import React from "react";
import Card from "../components/ui/Card";
import { useEvents } from "../hooks/useEvents";
import { useSuggestions } from "../hooks/useSuggestions";
import { useReceivers } from "../hooks/useReceivers";
import Button from "../components/ui/Button";

export default function Dashboard() {
  const { upcoming } = useEvents();
  const { recent } = useSuggestions();
  const { receivers } = useReceivers();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card title="Próximos eventos">
          {upcoming?.length ? upcoming.slice(0,3).map(ev => (
            <div key={ev.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
              <div>
                <div className="text-sm font-medium">{ev.title}</div>
                <div className="text-xs text-gray-500">{new Date(ev.event_date).toLocaleDateString()}</div>
              </div>
              <div className="text-sm text-gray-500">{ev.receiver_name}</div>
            </div>
          )) : <p className="text-sm text-gray-500">No hay eventos próximos.</p>}
        </Card>

        <Card title="Sugerencias recientes">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recent?.slice(0,6).map(p => (
              <div key={p.id} className="flex items-center space-x-3">
                <img src={p.thumbnail} className="w-12 h-12 rounded-md object-cover" alt={p.title} />
                <div>
                  <div className="text-sm font-medium">{p.title}</div>
                  <div className="text-xs text-gray-500">${p.price}</div>
                </div>
              </div>
            ))}
            {!recent?.length && <p className="text-sm text-gray-500">Sin sugerencias aún.</p>}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Tus receptores">
          <div className="space-y-3">
            {receivers?.slice(0,5).map(r => (
              <div key={r.id} className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{r.name}</div>
                  <div className="text-xs text-gray-500">{r.relationship}</div>
                </div>
                <Button variant="ghost" onClick={() => { /* navigate to receiver detail */ }}>Ver</Button>
              </div>
            ))}
            {!receivers?.length && <p className="text-sm text-gray-500">Crea tu primer receptor.</p>}
          </div>
        </Card>

        <Card title="Acciones rápidas">
          <div className="flex flex-col space-y-2">
            <Button onClick={() => { /* open modal */ }}>Agregar receptor</Button>
            <Button variant="secondary" onClick={() => { /* open suggestions */ }}>Ver sugerencias</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
