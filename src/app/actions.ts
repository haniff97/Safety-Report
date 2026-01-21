'use server'

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createReport(data: any) {
    try {
        const report = await prisma.report.create({
            data: {
                project_title: data.project_title,
                contractor_name: data.contractor_name,
                report_date: new Date(data.report_date),
                reported_by: data.reported_by,
                findings: {
                    create: data.findings.map((f: any) => ({
                        item_no: f.item_no,
                        description: f.description,
                        action_taken: f.action_taken,
                        status: f.status,
                        due_date: f.due_date ? new Date(f.due_date) : null,
                        image_url: f.image_url // Note: If big base64, DB might unnecessary bloat. Ideally upload to blob storage. But user said local env.
                    }))
                },
                observations: {
                    create: data.observations.map((o: string) => ({
                        observation: o
                    }))
                }
            }
        })
        revalidatePath('/')
        return { success: true, report }
    } catch (e: any) {
        console.error("Failed to create report:", e)
        return { success: false, error: e.message }
    }
}
