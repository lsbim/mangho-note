export type Site = "dcinside" | "arca";

export type MemoStatus = "blue" | "teal" | "yellow" | 'orange' | 'purple';

export type IdentityType = "id" | "nickname" | "ip";

export interface identityData {
    identity: string;
    identityType: IdentityType
}

export interface MemoEntry {
    memo: string;
    gameId: string;
    status: MemoStatus;
    time: string;
}

export type MemoStorage = {
    [site in Site]?: {
        [boardId: string]: {
            [identityType in IdentityType]?: Record<string, MemoEntry>;
        };
    };
};