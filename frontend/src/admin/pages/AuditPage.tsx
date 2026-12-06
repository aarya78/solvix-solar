import { ListView, type Column } from '../ListView'
import { adminApi, type Row } from '../api'
import { formatDate, text } from '../format'

const columns: Column<Row>[] = [
  { header: 'When', cell: (row) => formatDate(row.createdAt) },
  { header: 'Who', cell: (row) => text(row.actor) },
  { header: 'Action', cell: (row) => <span className="font-mono text-xs">{text(row.action)}</span> },
  { header: 'Record', cell: (row) => <span className="font-mono text-xs break-all">{text(row.entity)}</span>, className: 'hidden md:table-cell' },
  { header: 'Details', cell: (row) => <span className="font-mono text-xs break-all">{text(row.data)}</span>, className: 'hidden lg:table-cell' },
]

export function AuditPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Audit log</h1>
        <p className="text-sm text-muted-foreground">Who changed what, and who exported data. Personal values are never recorded here.</p>
      </div>
      <ListView<Row>
        label="audit events"
        queryKey={['admin', 'audit']}
        fetchPage={(query) => adminApi.audit(query)}
        columns={columns}
        rowKey={(row) => String(row.id)}
        searchPlaceholder="Search action, person or record"
        emptyMessage="No activity recorded yet."
      />
    </div>
  )
}
