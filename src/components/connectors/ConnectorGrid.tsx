import { ConnectorCard } from './ConnectorCard'
import type {
  ConnectorDefinition,
  ConnectorConnection,
  ConnectorSystem,
} from '@/types'

interface ConnectorGridProps {
  catalog: ConnectorDefinition[]
  connections: ConnectorConnection[]
  onConfigure: (system: ConnectorSystem) => void
  onSyncNow: (connectionId: string) => void
}

export function ConnectorGrid({
  catalog,
  connections,
  onConfigure,
  onSyncNow,
}: ConnectorGridProps) {
  const ehrSystems = catalog.filter((d) => d.category === 'ehr')
  const pmsSystems = catalog.filter((d) => d.category === 'pms')

  const findConnection = (system: ConnectorSystem) =>
    connections.find((c) => c.system === system)

  return (
    <div className="space-y-8">
      {/* EHR Systems */}
      <section>
        <h3 className="text-sm font-semibold text-text-primary mb-3">
          EHR Systems
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {ehrSystems.map((def) => {
            const conn = findConnection(def.system)
            return (
              <ConnectorCard
                key={def.system}
                definition={def}
                connection={conn}
                onConfigure={() => onConfigure(def.system)}
                onSyncNow={conn ? () => onSyncNow(conn.id) : undefined}
              />
            )
          })}
        </div>
      </section>

      {/* Practice Management */}
      <section>
        <h3 className="text-sm font-semibold text-text-primary mb-3">
          Practice Management
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pmsSystems.map((def) => {
            const conn = findConnection(def.system)
            return (
              <ConnectorCard
                key={def.system}
                definition={def}
                connection={conn}
                onConfigure={() => onConfigure(def.system)}
                onSyncNow={conn ? () => onSyncNow(conn.id) : undefined}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}
