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
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _AudioReorderBuffer_instances, _AudioReorderBuffer_next, _AudioReorderBuffer_pending, _AudioReorderBuffer_window, _AudioReorderBuffer_maxConcealRun, _AudioReorderBuffer_resyncDistance, _AudioReorderBuffer_resync, _AudioReorderBuffer_drain, _AudioReorderBuffer_farthestAhead, _AudioReorderBuffer_holeLength;
const SEQ_MOD = 0x10000;
const HALF = 0x8000;
function seqDelta(a, b) {
    const d = (b - a) & 0xffff;
    return d >= HALF ? d - SEQ_MOD : d;
}
export class AudioReorderBuffer {
    constructor({ window = 3, maxConcealRun = 5, resyncDistance = 250 } = {}) {
        _AudioReorderBuffer_instances.add(this);
        _AudioReorderBuffer_next.set(this, -1);
        _AudioReorderBuffer_pending.set(this, new Map());
        _AudioReorderBuffer_window.set(this, void 0);
        _AudioReorderBuffer_maxConcealRun.set(this, void 0);
        _AudioReorderBuffer_resyncDistance.set(this, void 0);
        this.stats = { duplicates: 0, late: 0, concealed: 0, resyncs: 0, delivered: 0 };
        __classPrivateFieldSet(this, _AudioReorderBuffer_window, window, "f");
        __classPrivateFieldSet(this, _AudioReorderBuffer_maxConcealRun, maxConcealRun, "f");
        __classPrivateFieldSet(this, _AudioReorderBuffer_resyncDistance, resyncDistance, "f");
    }
    reset() {
        __classPrivateFieldSet(this, _AudioReorderBuffer_next, -1, "f");
        __classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").clear();
    }
    push(seq, payload) {
        const out = [];
        if (__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f") < 0) {
            __classPrivateFieldSet(this, _AudioReorderBuffer_next, seq, "f");
        }
        const d = seqDelta(__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f"), seq);
        if (d < 0) {
            if (d < -__classPrivateFieldGet(this, _AudioReorderBuffer_resyncDistance, "f")) {
                __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_resync).call(this, seq);
            }
            else {
                this.stats.late++;
                return out;
            }
        }
        else if (d > __classPrivateFieldGet(this, _AudioReorderBuffer_resyncDistance, "f")) {
            __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_resync).call(this, seq);
        }
        if (__classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").has(seq)) {
            this.stats.duplicates++;
            return out;
        }
        __classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").set(seq, payload);
        __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_drain).call(this, out, false);
        return out;
    }
    flush() {
        const out = [];
        __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_drain).call(this, out, true);
        return out;
    }
}
_AudioReorderBuffer_next = new WeakMap(), _AudioReorderBuffer_pending = new WeakMap(), _AudioReorderBuffer_window = new WeakMap(), _AudioReorderBuffer_maxConcealRun = new WeakMap(), _AudioReorderBuffer_resyncDistance = new WeakMap(), _AudioReorderBuffer_instances = new WeakSet(), _AudioReorderBuffer_resync = function _AudioReorderBuffer_resync(seq) {
    this.stats.resyncs++;
    __classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").clear();
    __classPrivateFieldSet(this, _AudioReorderBuffer_next, seq, "f");
}, _AudioReorderBuffer_drain = function _AudioReorderBuffer_drain(out, force) {
    for (;;) {
        if (__classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").has(__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f"))) {
            out.push(__classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").get(__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f")));
            __classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").delete(__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f"));
            __classPrivateFieldSet(this, _AudioReorderBuffer_next, (__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f") + 1) & 0xffff, "f");
            this.stats.delivered++;
            continue;
        }
        if (__classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").size === 0) {
            return;
        }
        const farthest = __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_farthestAhead).call(this);
        if (!force && farthest < __classPrivateFieldGet(this, _AudioReorderBuffer_window, "f")) {
            return;
        }
        const hole = Math.min(__classPrivateFieldGet(this, _AudioReorderBuffer_maxConcealRun, "f"), __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_holeLength).call(this));
        for (let i = 0; i < hole; i++) {
            out.push(null);
            this.stats.concealed++;
        }
        __classPrivateFieldSet(this, _AudioReorderBuffer_next, (__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f") + __classPrivateFieldGet(this, _AudioReorderBuffer_instances, "m", _AudioReorderBuffer_holeLength).call(this)) & 0xffff, "f");
    }
}, _AudioReorderBuffer_farthestAhead = function _AudioReorderBuffer_farthestAhead() {
    let max = 0;
    for (const s of __classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").keys()) {
        const d = seqDelta(__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f"), s);
        if (d > max)
            max = d;
    }
    return max;
}, _AudioReorderBuffer_holeLength = function _AudioReorderBuffer_holeLength() {
    let min = Infinity;
    for (const s of __classPrivateFieldGet(this, _AudioReorderBuffer_pending, "f").keys()) {
        const d = seqDelta(__classPrivateFieldGet(this, _AudioReorderBuffer_next, "f"), s);
        if (d >= 0 && d < min)
            min = d;
    }
    return min === Infinity ? 0 : min;
};
//# sourceMappingURL=audio-reorder.js.map