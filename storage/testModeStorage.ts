export const testModeStorage = storage.defineItem<boolean>(
    'local:testmode', {
    fallback: false,
}
);

export const isTestMode = async () => (await testModeStorage.getValue()) === true;