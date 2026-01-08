'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { useRouter } from 'next/navigation'

interface DeadlineData {
  caseId: string
  caseTitle: string
  deadline: string | Date
  daysRemaining: number
  priority: string
  status: string
  practiceArea: string | null
}

interface Props {
  data: DeadlineData[]
}

const PRIORITY_VARIANTS: Record<string, 'default' | 'destructive' | 'secondary'> = {
  'CRITICAL': 'destructive',
  'HIGH': 'default',
  'MEDIUM': 'secondary',
  'LOW': 'secondary'
}

export function UpcomingDeadlinesTable({ data }: Props) {
  const router = useRouter()

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Upcoming Deadlines
          </CardTitle>
          <CardDescription>Important dates in the next 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No upcoming deadlines in the next 30 days</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Upcoming Deadlines
        </CardTitle>
        <CardDescription>
          {data.length} {data.length === 1 ? 'deadline' : 'deadlines'} in the next 30 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Case</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Days Left</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Practice Area</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow
                key={item.caseId}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => router.push(`/cases/${item.caseId}`)}
              >
                <TableCell className="font-medium max-w-[300px] truncate">
                  {item.caseTitle}
                </TableCell>
                <TableCell>
                  {format(new Date(item.deadline), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {item.daysRemaining <= 7 && (
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    )}
                    <span className={item.daysRemaining <= 7 ? 'text-destructive font-medium' : ''}>
                      {item.daysRemaining} {item.daysRemaining === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={PRIORITY_VARIANTS[item.priority] || 'secondary'}>
                    {item.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {item.practiceArea || 'General'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
