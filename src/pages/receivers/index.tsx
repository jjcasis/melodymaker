import React from "react";
import { useReceivers } from "../../hooks/useReceivers";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { Link } from "react-router-dom";

export default function ReceiversList() {
  const { receivers, refresh } = useReceivers();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Receptores</h2>
        <div className="flex space-x-2">
          <Link to="/receivers/new"><Button>Nuevo receptor</Button></Link>
          <Button variant="ghost" onClick={refresh}>Refrescar</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {receivers?.map(r => (
          <Card key={r.id} title={r.name} footer={<div className="flex justify-end"><Link to={`/receivers/${r.id}`}><Button variant="ghost">Abrir</Button></Link></div>}>
            <div className="text-sm text-gray-600">{r.relationship || "—"}</div>
            <div className="mt-2 text-xs text-gray-500">Eventos: {r.events_count || 0} • Items guardados: {r.items_count || 0}</div>
          </Card>
        ))}
        {!receivers?.length && <p className="text-sm text-gray-500">No hay receptores. Agrega el primero.</p>}
      </div>
    </div>
  );
}
