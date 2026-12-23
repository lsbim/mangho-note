import { memoStorage } from "@/storage/memoStorage";
import type { IdentityType, MemoStatus, MemoStorage, Site } from "@/types/memoType";

// 내보내기
export async function exportMemoBackup() {
    const data = await memoStorage.getValue();
    const json = JSON.stringify({ version: 1, data }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `mangho-note-backup-${new Date().toISOString().slice(0, 10)}.json`; // 2026-09-23 형식
    a.click();

    URL.revokeObjectURL(url);
}

export interface ParsedBackup {
    data: MemoStorage;
    count: number;
}

// 불러온 메모 json 파일을 가공
export function parseMemoBackup(text: string): ParsedBackup | null {
    let parsed: { version: number; data: MemoStorage };
    try {
        parsed = JSON.parse(text);
    } catch {
        return null;
    }
    if (!parsed?.data) return null;

    const sanitized = sanitizeMemoStorage(parsed.data);
    return { data: sanitized, count: countMemos(sanitized) };
}

// 스토리지에 적용
export async function applyMemoBackup(data: MemoStorage) {
    await memoStorage.setValue(data);
}

const VALID_SITES: Site[] = ['dcinside', 'arca'];
const VALID_IDENTITY_TYPES: IdentityType[] = ['id', 'nickname', 'ip'];
const VALID_STATUSES: MemoStatus[] = ['blue', 'teal', 'yellow', 'orange', 'purple'];

// 올바른 메모만 거르기
function sanitizeMemoStorage(data: MemoStorage): MemoStorage {
    if (typeof data !== 'object' || data === null) return {};

    const result: MemoStorage = {};

    for (const site of Object.keys(data) as Site[]) {
        if (!VALID_SITES.includes(site)) continue;

        const boards = data[site];
        if (!boards) continue;

        for (const boardId of Object.keys(boards)) {
            const byIdentityType = boards[boardId];
            if (!byIdentityType) continue;

            for (const identityType of Object.keys(byIdentityType) as IdentityType[]) {
                if (!VALID_IDENTITY_TYPES.includes(identityType)) continue;

                const entries = byIdentityType[identityType];
                if (!entries) continue;

                for (const identity of Object.keys(entries)) {
                    const entry = entries[identity];
                    if (!entry || !VALID_STATUSES.includes(entry.status)) continue;

                    result[site] ??= {};
                    result[site]![boardId] ??= {};
                    result[site]![boardId]![identityType] ??= {};
                    result[site]![boardId]![identityType]![identity] = entry;
                }
            }
        }
    }

    return result;
}

// 가져온 메모가 몇 건인지(유저 수)
function countMemos(data: MemoStorage): number {
    let count = 0;

    for (const boards of Object.values(data)) {
        if (!boards) continue;
        for (const byIdentityType of Object.values(boards)) {
            if (!byIdentityType) continue;
            for (const entries of Object.values(byIdentityType)) {
                if (!entries) continue;
                count += Object.keys(entries).length;
            }
        }
    }
    return count;
}

// 메모 병합하기
function mergeMemoStorage(base: MemoStorage, incoming: MemoStorage): MemoStorage {
    const result: MemoStorage = structuredClone(base); // structuredClone는 객체 깊은복사하는 JS 내장함수

    for (const site of Object.keys(incoming) as Site[]) {
        const boards = incoming[site];
        if (!boards) continue;

        for (const boardId of Object.keys(boards)) {
            const byIdentityType = boards[boardId];
            if (!byIdentityType) continue;

            for (const identityType of Object.keys(byIdentityType) as IdentityType[]) {
                const entries = byIdentityType[identityType];
                if (!entries) continue;

                for (const [identity, entry] of Object.entries(entries)) {
                    result[site] ??= {};
                    result[site]![boardId] ??= {};
                    result[site]![boardId]![identityType] ??= {};
                    result[site]![boardId]![identityType]![identity] ??= entry;
                }
            }
        }
    }

    return result;
}

// 현재 저장된 메모와 병합하여 storage 적용
export async function mergeMemoBackup(incoming: MemoStorage) {
    const current = await memoStorage.getValue();
    const merged = mergeMemoStorage(current, incoming);
    await memoStorage.setValue(merged);
}