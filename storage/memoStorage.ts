import type { IdentityType, MemoStatus, MemoStorage, Site } from "@/types/memoType";

export const memoStorage = storage.defineItem<MemoStorage>(
    "local:memos",
    {
        fallback: {},
    },
);


interface AddMemoParams {
    site: Site;
    boardId: string;
    identityType: IdentityType;
    identity: string;
    memo: string;
    gameId: string;
    status: MemoStatus;
}

export async function addMemo({
    site,
    boardId,
    identityType,
    identity,
    memo,
    gameId,
    status,
}: AddMemoParams) {
    const data = await memoStorage.getValue();

    data[site] ??= {};
    data[site]![boardId] ??= {};
    data[site]![boardId]![identityType] ??= {};

    data[site]![boardId]![identityType]![identity] = {
        memo,
        gameId,
        status,
        time: new Date().toISOString(),
    };

    await memoStorage.setValue(data);

    console.log(await memoStorage.getValue());
}

export async function deleteMemo(
    site: Site,
    boardId: string,
    identityType: IdentityType,
    identity: string,
) {
    const data = await memoStorage.getValue();

    delete data[site]?.[boardId]?.[identityType]?.[identity];

    await memoStorage.setValue(data);
}

export function findMemoByIdentity(
    data: MemoStorage,
    site: Site,
    boardId: string,
    identityType: IdentityType,
    identity: string,
) {
    return (
        data[site]?.[boardId]?.[identityType]?.[identity] ??
        data[site]?.all_board?.[identityType]?.[identity]
    );
}