/* eslint-disable jsx-a11y/alt-text */
import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image, Font } from '@react-pdf/renderer';

// Register a standard font if needed, or use Helvetica which is built-in
// Font.register({ family: 'Roboto', src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.1/fonts/Roboto/roboto-light-webfont.ttf' });

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        padding: 30,
        fontFamily: 'Helvetica',
        fontSize: 10,
    },
    header: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#000000',
        paddingBottom: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 5,
        color: '#008375', // Petronas-ish Teal? Or similar premium color.
    },
    subtitle: {
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 10,
    },
    infoTable: {
        display: 'flex',
        flexDirection: 'column',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        marginBottom: 20,
    },
    infoRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    infoLabel: {
        width: '30%',
        backgroundColor: '#f9fafb',
        padding: 5,
        fontWeight: 'bold',
        borderRightWidth: 1,
        borderRightColor: '#e5e7eb',
    },
    infoValue: {
        width: '70%',
        padding: 5,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: 15,
        marginBottom: 10,
        paddingBottom: 5,
        borderBottomWidth: 2,
        borderBottomColor: '#008375',
    },
    table: {
        display: 'flex',
        flexDirection: 'column',
        borderWidth: 1,
        borderColor: '#000',
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#008375',
        color: '#FFF',
        fontWeight: 'bold',
        padding: 5,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
        minHeight: 30,
    },
    colNo: { width: '5%', padding: 4 },
    colDesc: { width: '35%', padding: 4 },
    colAction: { width: '25%', padding: 4 },
    colStatus: { width: '10%', padding: 4, textAlign: 'center' },
    colDate: { width: '15%', padding: 4 },
    colImage: { width: '10%', padding: 4 },

    image: {
        width: 40,
        height: 40,
        objectFit: 'cover',
    },

    statusOpen: {
        color: '#ef4444', // Red
        fontWeight: 'bold',
    },
    statusClose: {
        color: '#10b981', // Green
        fontWeight: 'bold',
    },

    observationItem: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    bullet: {
        width: 10,
    },

    signatureSection: {
        marginTop: 40,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    signatureBox: {
        width: '30%',
        alignItems: 'center',
    },
    signatureLine: {
        marginTop: 40,
        borderBottomWidth: 1,
        borderBottomColor: '#000',
        width: '100%',
        marginBottom: 5,
    },
    signatureImage: {
        width: 80,
        height: 40,
        position: 'absolute',
        bottom: 25,
    },
    roleTitle: {
        fontWeight: 'bold',
        fontSize: 9,
    }
});

interface Finding {
    item_no: number;
    description: string;
    action_taken: string;
    status: 'Open' | 'Close';
    due_date?: string;
    image_url?: string; // base64 or url
}

interface ReportData {
    project_title: string;
    contractor_name: string;
    report_date: string; // ISO string
    reported_by?: string;
    findings: Finding[];
    observations: string[];
    signatures: {
        prepared_by?: string; // Data URL
        contractor_sss?: string;
        approved_by?: string;
    };
}

export const HSEPDFDocument = ({ data }: { data: ReportData }) => (
    <Document>
        <Page size="A4" style={styles.page}>
            <View style={styles.header}>
                <Text style={styles.title}>HSE SURVEILLANCE REPORT</Text>
                <Text style={styles.subtitle}>Safety, Health, and Environment</Text>
            </View>

            <View style={styles.infoTable}>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Project Title:</Text>
                    <Text style={styles.infoValue}>{data.project_title}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Contractor:</Text>
                    <Text style={styles.infoValue}>{data.contractor_name}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Date:</Text>
                    <Text style={styles.infoValue}>{data.report_date ? new Date(data.report_date).toLocaleDateString() : ''}</Text>
                </View>
            </View>

            <Text style={styles.sectionTitle}>Findings & Non-Conformance</Text>
            <View style={styles.table}>
                <View style={styles.tableHeader}>
                    <Text style={styles.colNo}>No</Text>
                    <Text style={styles.colDesc}>Description</Text>
                    <Text style={styles.colAction}>Action Taken</Text>
                    <Text style={styles.colStatus}>Status</Text>
                    <Text style={styles.colDate}>Due Date</Text>
                    <Text style={styles.colImage}>Img</Text>
                </View>
                {data.findings.map((finding, i) => (
                    <View key={i} style={styles.tableRow}>
                        <Text style={styles.colNo}>{finding.item_no}</Text>
                        <Text style={styles.colDesc}>{finding.description}</Text>
                        <Text style={styles.colAction}>{finding.action_taken}</Text>
                        <Text style={styles.colStatus}>
                            <Text style={finding.status === 'Open' ? styles.statusOpen : styles.statusClose}>
                                {finding.status}
                            </Text>
                        </Text>
                        <Text style={styles.colDate}>{finding.due_date ? new Date(finding.due_date).toLocaleDateString() : '-'}</Text>
                        <View style={styles.colImage}>
                            {finding.image_url ?
                                <Image src={finding.image_url} style={styles.image} />
                                : null}
                        </View>
                    </View>
                ))}
                {data.findings.length === 0 && (
                    <View style={styles.tableRow}>
                        <Text style={{ padding: 10, textAlign: 'center', width: '100%' }}>No findings recorded.</Text>
                    </View>
                )}
            </View>

            <Text style={styles.sectionTitle}>Good Observations</Text>
            <View>
                {data.observations.length > 0 ? data.observations.map((obs, i) => (
                    <View key={i} style={styles.observationItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text>{obs}</Text>
                    </View>
                )) : <Text>No observations recorded.</Text>}
            </View>

            <View style={styles.signatureSection}>
                <View style={styles.signatureBox}>
                    {data.signatures.prepared_by && <Image src={data.signatures.prepared_by} style={styles.signatureImage} />}
                    <View style={styles.signatureLine} />
                    <Text style={styles.roleTitle}>Prepared By</Text>
                    <Text style={{ fontSize: 8 }}>HSE Supervisor</Text>
                </View>
                <View style={styles.signatureBox}>
                    {data.signatures.contractor_sss && <Image src={data.signatures.contractor_sss} style={styles.signatureImage} />}
                    <View style={styles.signatureLine} />
                    <Text style={styles.roleTitle}>Contractor SSS</Text>
                    <Text style={{ fontSize: 8 }}>Site Safety Supervisor</Text>
                </View>
                <View style={styles.signatureBox}>
                    {data.signatures.approved_by && <Image src={data.signatures.approved_by} style={styles.signatureImage} />}
                    <View style={styles.signatureLine} />
                    <Text style={styles.roleTitle}>Approved By</Text>
                    <Text style={{ fontSize: 8 }}>Project Manager</Text>
                </View>
            </View>
        </Page>
    </Document>
);
