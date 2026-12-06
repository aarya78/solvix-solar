import { Construction } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function ComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <Construction className="size-6 text-muted-foreground" aria-hidden />
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>This section is not available yet.</CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </div>
  )
}
