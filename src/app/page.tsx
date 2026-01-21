import { prisma } from "@/lib/prisma"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Calendar, User, AlertCircle, CheckCircle2 } from "lucide-react"

async function getRecentReports() {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { created_at: 'desc' },
      take: 10,
      include: { findings: true }
    })
    return reports
  } catch (e) {
    console.error("Database connection failed or table does not exist yet.", e)
    return []
  }
}

export default async function Dashboard() {
  const reports = await getRecentReports()

  const totalFindings = reports.reduce((acc, r) => acc + r.findings.length, 0)
  const openFindings = reports.reduce((acc, r) => acc + r.findings.filter(f => f.status === 'Open').length, 0)

  return (
    <div className="min-h-screen bg-muted/40 p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">HSE Surveillance</h1>
            <p className="text-muted-foreground">Manage and track HSE surveillance reports.</p>
          </div>
          <Link href="/reports/new">
            <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
              <Plus className="mr-2 h-4 w-4" />
              New Report
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reports.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{openFindings}</div>
              <p className="text-xs text-muted-foreground">Across recent reports</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Findings</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalFindings}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="col-span-full shadow-md">
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
            <CardDescription>A list of recently created surveillance reports.</CardDescription>
          </CardHeader>
          <CardContent>
            {reports.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                <FileText className="h-10 w-10 mb-4 opacity-50" />
                <p className="text-lg font-medium">No reports yet</p>
                <p className="text-sm text-balance max-w-sm mb-4">Create your first HSE surveillance report to start tracking findings and observations.</p>
                <Link href="/reports/new">
                  <Button variant="outline">Create Report</Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-2">
                {reports.map((report) => {
                  const hasOpen = report.findings.some(f => f.status === 'Open')
                  return (
                    <div key={report.id} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border p-4 bg-card hover:bg-accent/50 transition-all cursor-pointer group shadow-sm hover:shadow-md">
                      <div className="space-y-1 mb-2 sm:mb-0">
                        <p className="font-medium leading-none group-hover:underline text-lg">{report.project_title}</p>
                        <div className="flex flex-wrap items-center text-sm text-muted-foreground gap-x-4 gap-y-1">
                          <div className="flex items-center"><User className="mr-1 h-3 w-3" /> {report.contractor_name}</div>
                          <div className="flex items-center"><Calendar className="mr-1 h-3 w-3" /> {new Date(report.report_date).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-muted-foreground">{report.findings.length} Finding{report.findings.length !== 1 ? 's' : ''}</Badge>
                        <Badge variant={hasOpen ? 'destructive' : 'success'} className="animate-in fade-in zoom-in duration-300">
                          {hasOpen ? 'Open Issues' : 'Resolved'}
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
