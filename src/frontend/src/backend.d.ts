import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface http_header {
    value: string;
    name: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Reminder {
    id: bigint;
    owner: Principal;
    createdAt: bigint;
    reminderType: string;
    message: string;
    sessionId: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Report {
    id: bigint;
    owner: Principal;
    analysisJson: string;
    file: ExternalBlob;
    role: string;
    extractedText: string;
    filename: string;
    sessionId: string;
    healthScore: bigint;
    uploadedAt: bigint;
}
export interface UserProfile {
    name: string;
    email: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addReminder(sessionId: string, reminderType: string, message: string): Promise<bigint>;
    analyzeReport(reportId: bigint, openaiApiKey: string): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createReport(sessionId: string, role: string, filename: string, file: ExternalBlob): Promise<bigint>;
    explainReport(reportId: bigint, language: string, openaiApiKey: string): Promise<string>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getReminders(sessionId: string): Promise<Array<Reminder>>;
    getReport(reportId: bigint): Promise<Report>;
    getSessionReports(sessionId: string): Promise<Array<Report>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    translateText(text: string, targetLang: string, googleApiKey: string): Promise<string>;
    updateReportAnalysis(reportId: bigint, analysisJson: string, healthScore: bigint): Promise<void>;
    updateReportText(reportId: bigint, extractedText: string): Promise<void>;
}
