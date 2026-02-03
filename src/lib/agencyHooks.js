/**
 * Agency Coordination Hooks
 * Manages communication between Local Defense Grid and Central Agency (Simulated).
 */
import { useState, useCallback } from 'react';

const AGENCY_STORAGE_KEY = 'agency_reports';

export function useAgencyDispatch() {
    const dispatchToAgency = useCallback((detectionResult) => {
        const report = {
            id: `INCIDENT-${Date.now().toString().slice(-6)}`,
            timestamp: new Date().toISOString(),
            source: 'HX_CDRS_NODE_01', // Our dashboard ID
            target: {
                type: detectionResult.type,
                riskScore: detectionResult.risk,
                confidence: detectionResult.confidence,
                features: detectionResult.rawFeatures // The forensic evidence
            },
            status: 'PENDING_REVIEW', // PENDING_REVIEW -> SUSPENDED | REJECTED
            reasoning: detectionResult.reasoning
        };

        const currentReports = JSON.parse(localStorage.getItem(AGENCY_STORAGE_KEY) || '[]');
        const updatedReports = [report, ...currentReports];
        localStorage.setItem(AGENCY_STORAGE_KEY, JSON.stringify(updatedReports));

        return report.id;
    }, []);

    const getReports = useCallback(() => {
        return JSON.parse(localStorage.getItem(AGENCY_STORAGE_KEY) || '[]');
    }, []);

    const updateReportStatus = useCallback((id, status) => {
        const currentReports = JSON.parse(localStorage.getItem(AGENCY_STORAGE_KEY) || '[]');
        const updatedReports = currentReports.map(r =>
            r.id === id ? { ...r, status, resolvedAt: new Date().toISOString() } : r
        );
        localStorage.setItem(AGENCY_STORAGE_KEY, JSON.stringify(updatedReports));
        return updatedReports;
    }, []);

    return { dispatchToAgency, getReports, updateReportStatus };
}

export function useForensics() {
    const downloadForensicReport = useCallback((report) => {
        const forensicsData = {
            reportId: report.id,
            generatedAt: new Date().toISOString(),
            chainOfCustody: {
                detectedBy: report.source,
                verifiedBy: 'Central_Agency_AI_Core'
            },
            evidence: {
                timeline_data: "See attached behavioral_series.json", // In real app would include series
                feature_vector: report.target.features,
                risk_analysis: {
                    score: report.target.riskScore,
                    factors: report.reasoning
                }
            }
        };

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(forensicsData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `${report.id}_FORENSICS.json`);
        document.body.appendChild(downloadAnchorNode); // required for firefox
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    }, []);

    return { downloadForensicReport };
}
