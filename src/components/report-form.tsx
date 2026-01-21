"use client"

import * as React from "react"
import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import SignatureCanvas from "react-signature-canvas"
import { PDFDownloadLink } from "@react-pdf/renderer"
import { HSEPDFDocument } from "@/components/pdf-document"
import { createReport } from "@/app/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Save, FileDown, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react"

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = error => reject(error)
    })
}

interface Finding {
    id: string; // temp id
    item_no: number;
    description: string;
    action_taken: string;
    status: 'Open' | 'Close';
    due_date: string;
    image_url: string;
}

export function ReportForm() {
    const router = useRouter()
    const [isSaving, setIsSaving] = useState(false)

    // Header
    const [projectTitle, setProjectTitle] = useState("")
    const [contractorName, setContractorName] = useState("")
    const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0])
    const [reportedBy, setReportedBy] = useState("")

    // Findings
    const [findings, setFindings] = useState<Finding[]>([])
    const [newFinding, setNewFinding] = useState<Partial<Finding>>({ status: 'Open' })
    const findingFileRef = useRef<HTMLInputElement>(null)

    // Observations
    const [observations, setObservations] = useState<string[]>([])
    const [newObservation, setNewObservation] = useState("")

    // Signatures
    const sigRef1 = useRef<any>(null)
    const sigRef2 = useRef<any>(null)
    const sigRef3 = useRef<any>(null)

    // Computed Data for PDF
    const [pdfData, setPdfData] = useState<any>(null)

    const handleAddFinding = async () => {
        if (!newFinding.description || !newFinding.action_taken) return;

        const item_no = findings.length + 1
        const f: Finding = {
            id: Math.random().toString(36).substring(7),
            item_no,
            description: newFinding.description,
            action_taken: newFinding.action_taken,
            status: newFinding.status || 'Open',
            due_date: newFinding.due_date || "",
            image_url: newFinding.image_url || ""
        }
        setFindings([...findings, f])
        setNewFinding({ status: 'Open', description: "", action_taken: "", due_date: "", image_url: "" })
        if (findingFileRef.current) findingFileRef.current.value = ""
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const base64 = await fileToBase64(file)
            setNewFinding({ ...newFinding, image_url: base64 })
        }
    }

    const handleAddObservation = () => {
        if (!newObservation) return
        setObservations([...observations, newObservation])
        setNewObservation("")
    }

    const getReportData = () => {
        const s1 = sigRef1.current?.isEmpty() ? null : sigRef1.current?.getTrimmedCanvas().toDataURL('image/png')
        const s2 = sigRef2.current?.isEmpty() ? null : sigRef2.current?.getTrimmedCanvas().toDataURL('image/png')
        const s3 = sigRef3.current?.isEmpty() ? null : sigRef3.current?.getTrimmedCanvas().toDataURL('image/png')

        return {
            project_title: projectTitle,
            contractor_name: contractorName,
            report_date: reportDate,
            reported_by: reportedBy,
            findings: findings,
            observations: observations,
            signatures: {
                prepared_by: s1,
                contractor_sss: s2,
                approved_by: s3
            }
        }
    }

    const handleSave = async () => {
        setIsSaving(true)
        const data = getReportData()
        setPdfData(data) // Store for PDF generation
        const res = await createReport(data)
        setIsSaving(false)
        if (res.success) {
            // Maybe redirect or show toast?
            // router.push('/') // Don't redirect immediately so they can download PDF
        }
    }

    return (
        <div className="grid gap-8">
            {/* Header Info */}
            <Card>
                <CardHeader>
                    <CardTitle>Project Details</CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Project Title</Label>
                        <Input value={projectTitle} onChange={e => setProjectTitle(e.target.value)} placeholder="e.g. Turnaround Maintenance" />
                    </div>
                    <div className="space-y-2">
                        <Label>Contractor Name</Label>
                        <Input value={contractorName} onChange={e => setContractorName(e.target.value)} placeholder="e.g. ABC Engineering" />
                    </div>
                    <div className="space-y-2">
                        <Label>Date of Inspection</Label>
                        <Input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Reported By</Label>
                        <Input value={reportedBy} onChange={e => setReportedBy(e.target.value)} placeholder="Your Name" />
                    </div>
                </CardContent>
            </Card>

            {/* Findings */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Findings & Non-Conformance</CardTitle>
                    <Badge>{findings.length} Items</Badge>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* List */}
                    <div className="space-y-4">
                        {findings.map((f, i) => (
                            <div key={f.id} className="border p-4 rounded-lg bg-card grid gap-4 md:grid-cols-[auto_1fr_auto]">
                                <div className="font-bold text-muted-foreground">#{i + 1}</div>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    <div>
                                        <div className="font-semibold">{f.description}</div>
                                        <div className="text-sm text-muted-foreground">Action: {f.action_taken}</div>
                                    </div>
                                    <div className="text-sm flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            Status:
                                            <Badge variant={f.status === 'Open' ? 'destructive' : 'success'}>{f.status}</Badge>
                                        </div>
                                        <div>Due: {f.due_date || '-'}</div>
                                        {f.image_url && <div className="text-xs text-blue-500">Image attached</div>}
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => setFindings(findings.filter(x => x.id !== f.id))}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        ))}
                    </div>

                    {/* Add New */}
                    <div className="border border-dashed p-4 rounded-lg bg-muted/20 space-y-4">
                        <div className="font-medium text-sm">Add New Finding</div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea value={newFinding.description} onChange={e => setNewFinding({ ...newFinding, description: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Action Taken</Label>
                                <Textarea value={newFinding.action_taken} onChange={e => setNewFinding({ ...newFinding, action_taken: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <div className="flex items-center gap-4">
                                    <Button
                                        type="button"
                                        variant={newFinding.status === 'Open' ? 'destructive' : 'outline'}
                                        onClick={() => setNewFinding({ ...newFinding, status: 'Open' })}
                                        className="w-24"
                                    >
                                        Open
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={newFinding.status === 'Close' ? 'default' : 'outline'}
                                        onClick={() => setNewFinding({ ...newFinding, status: 'Close' })}
                                        className={newFinding.status === 'Close' ? "w-24 bg-emerald-500 hover:bg-emerald-600" : "w-24"}
                                    >
                                        Close
                                    </Button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Due Date (if Open)</Label>
                                <Input type="date" value={newFinding.due_date} onChange={e => setNewFinding({ ...newFinding, due_date: e.target.value })} />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Upload Image</Label>
                                <Input type="file" accept="image/*" ref={findingFileRef} onChange={handleImageUpload} />
                            </div>
                        </div>
                        <Button onClick={handleAddFinding} className="w-full" variant="secondary"><Plus className="h-4 w-4 mr-2" /> Add Finding</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Observations */}
            <Card>
                <CardHeader>
                    <CardTitle>Good Observations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ul className="list-disc pl-5 space-y-1">
                        {observations.map((obs, i) => (
                            <li key={i} className="flex justify-between items-center text-sm">
                                <span>{obs}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setObservations(observations.filter((_, idx) => idx !== i))}>
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                    <div className="flex gap-2">
                        <Input value={newObservation} onChange={e => setNewObservation(e.target.value)} placeholder="Enter valid observation..." />
                        <Button onClick={handleAddObservation}><Plus className="h-4 w-4" /></Button>
                    </div>
                </CardContent>
            </Card>

            {/* Signatures */}
            <Card>
                <CardHeader>
                    <CardTitle>Signatures</CardTitle>
                    <CardDescription>Please sign in the boxes below.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-6">
                    {[
                        { label: "Prepared By (HSE)", ref: sigRef1 },
                        { label: "Contractor SSS", ref: sigRef2 },
                        { label: "Approved By (PM)", ref: sigRef3 }
                    ].map((sig, i) => (
                        <div key={i} className="space-y-2">
                            <Label>{sig.label}</Label>
                            <div className="border rounded-md h-[150px] bg-white shadow-sm overflow-hidden relative group">
                                <SignatureCanvas
                                    ref={sig.ref}
                                    canvasProps={{
                                        className: "w-full h-full"
                                    }}
                                />
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => sig.ref.current?.clear()}
                                >
                                    <RefreshCw className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-4 pb-12">
                <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button onClick={handleSave} disabled={isSaving} className="min-w-[120px]">
                    {isSaving ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Report</>}
                </Button>

                {pdfData && (
                    <PDFDownloadLink document={<HSEPDFDocument data={pdfData} />} fileName={`HSE_Report_${projectTitle}.pdf`}>
                        {({ blob, url, loading, error }) => (
                            <Button variant="secondary" disabled={loading} className="min-w-[150px] bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-emerald-200 border">
                                {loading ? 'Generating PDF...' : <><FileDown className="mr-2 h-4 w-4" /> Download PDF</>}
                            </Button>
                        )}
                    </PDFDownloadLink>
                )}
            </div>
        </div>
    )
}
