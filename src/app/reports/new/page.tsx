import { ReportForm } from "@/components/report-form"

export default function NewReportPage() {
    return (
        <div className="min-h-screen bg-muted/40 p-8">
            <div className="mx-auto max-w-5xl space-y-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">New HSE Report</h1>
                    <p className="text-muted-foreground">Fill in the details below to generate a new surveillance report.</p>
                </div>
                <ReportForm />
            </div>
        </div>
    )
}
