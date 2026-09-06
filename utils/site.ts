export type Site = 'dcinsde' | 'arca';

export function getSite() {
    const host = window.location.hostname
    if (host.includes('dcinside.com')) return 'dcinside'
    if (host.includes('arca.live')) return 'arca';
    return null;
}

export function getBoardName(): string {
    const site = getSite();

    if (site === 'dcinside') {
        const el = document.querySelector('.page_head h2 a');
        return el?.textContent?.trim() ?? '';
    }

    const el = document.querySelector<HTMLElement>('[data-channel-name]');
    return el?.dataset.channelName?.trim() ?? '';
}