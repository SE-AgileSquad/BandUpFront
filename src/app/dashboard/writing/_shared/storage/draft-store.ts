const PREFIX = "bandup:writing:draft:v1";

type Stored = {
    text: string;
    savedAt: number;
    pending?: { key: string; text: string };
};

const memory = new Map<string, Stored>();
let available: boolean | undefined;

const keyOf = (userId: string, promptId: string) => `${PREFIX}:${userId}:${promptId}`;

function storage(): Storage | null {
    if (typeof window === "undefined" || available === false) return null;
    try {
        const store = window.localStorage;
        if (available === undefined) {
            store.setItem(`${PREFIX}:probe`, "1");
            store.removeItem(`${PREFIX}:probe`);
            available = true;
        }
        return store;
    } catch {
        available = false;
        return null;
    }
}

function read(key: string): Stored | null {
    const store = storage();
    if (!store) return memory.get(key) ?? null;
    try {
        const raw = store.getItem(key);
        if (!raw) return null;
        const data = JSON.parse(raw) as Partial<Stored> | null;
        if (!data || typeof data.text !== "string") return null;
        const pending =
            data.pending &&
                typeof data.pending.key === "string" &&
                typeof data.pending.text === "string"
                ? data.pending
                : undefined;
        return { text: data.text, savedAt: Number(data.savedAt) || 0, pending };
    } catch {
        return null;
    }
}

function write(key: string, value: Stored) {
    memory.set(key, value);
    try {
        storage()?.setItem(key, JSON.stringify(value));
    } catch {
        // quota or blocked: the in-memory copy still holds the draft
    }
}

function erase(key: string) {
    memory.delete(key);
    try {
        storage()?.removeItem(key);
    } catch {
        // ignore
    }
}

function createKey() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
        const random = (Math.random() * 16) | 0;
        return (char === "x" ? random : (random & 3) | 8).toString(16);
    });
}

export const writingDraftStore = {
    get(userId: string, promptId: string) {
        return read(keyOf(userId, promptId));
    },

    save(userId: string, promptId: string, text: string) {
        const key = keyOf(userId, promptId);
        const current = read(key);
        if (!text.trim() && !current?.pending) {
            erase(key);
            return;
        }
        write(key, { text, savedAt: Date.now(), pending: current?.pending });
    },

    keyFor(userId: string, promptId: string, text: string) {
        const key = keyOf(userId, promptId);
        const current = read(key);
        if (current?.pending && current.pending.text === text) return current.pending.key;
        const created = createKey();
        write(key, { text, savedAt: Date.now(), pending: { key: created, text } });
        return created;
    },

    remove(userId: string, promptId: string) {
        erase(keyOf(userId, promptId));
    },
};