// @ts-nocheck
/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
/* baileys-1.1.1 Core — Fast Binary-Search KeyedDB */

export default class KeyedDB {
    constructor(keyExtractor, comparator) {
        this._key = keyExtractor;
        this._cmp = comparator || ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
        this.array = [];
        this._index = new Map();
    }

    get length() {
        return this.array.length;
    }

    _lowerBound(keyVal) {
        let lo = 0;
        let hi = this.array.length;
        while (lo < hi) {
            const mid = (lo + hi) >>> 1;
            const c = this._cmp(this._key(this.array[mid]), keyVal);
            if (c < 0) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    get(id) {
        return this._index.get(id);
    }

    insert(...items) {
        for (const item of items) {
            const keyVal = this._key(item);
            if (this._index.has(item.id)) {
                this.deleteById(item.id);
            }
            const idx = this._lowerBound(keyVal);
            this.array.splice(idx, 0, item);
            if (item.id !== undefined) {
                this._index.set(item.id, item);
            }
        }
    }

    upsert(...items) {
        this.insert(...items);
    }

    update(id, updateFn) {
        const existing = this._index.get(id);
        if (!existing) return false;
        this.deleteById(id);
        updateFn(existing);
        this.insert(existing);
        return true;
    }

    delete(item) {
        return this.deleteById(item?.id);
    }

    deleteById(id) {
        const existing = this._index.get(id);
        if (!existing) return false;
        this._index.delete(id);
        const pos = this.array.indexOf(existing);
        if (pos !== -1) this.array.splice(pos, 1);
        return true;
    }

    filter(predicate) {
        const out = new KeyedDB(this._key, this._cmp);
        for (const item of this.array) {
            if (predicate(item)) out.insert(item);
        }
        return out;
    }

    paginated(cursor, limit, direction = 'before') {
        if (!cursor) {
            const slice = direction === 'before'
                ? this.array.slice(-limit)
                : this.array.slice(0, limit);
            return slice;
        }
        const keyVal = this._key(cursor);
        const idx = this._lowerBound(keyVal);
        if (direction === 'before') {
            return this.array.slice(Math.max(0, idx - limit), idx);
        }
        return this.array.slice(idx + 1, idx + 1 + limit);
    }

    clear() {
        this.array.length = 0;
        this._index.clear();
    }

    toJSON() {
        return this.array.slice();
    }
}
