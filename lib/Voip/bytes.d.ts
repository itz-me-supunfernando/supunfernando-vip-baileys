export function readUInt16BE(buf: any, offset: any): number;
export function readUInt32BE(buf: any, offset: any): number;
export function readUInt32LE(buf: any, offset: any): number;
export function readBigUInt64BE(buf: any, offset: any): bigint;
export function writeUInt16BE(buf: any, value: any, offset: any): void;
export function writeUInt32BE(buf: any, value: any, offset: any): void;
export function writeUInt32LE(buf: any, value: any, offset: any): void;
export function writeBigUInt64BE(buf: any, value: any, offset: any): void;
export function toArrayBuffer(bytes: any): any;
import { base64ToBytes } from './shim/util.js';
import { bytesToBase64 } from './shim/util.js';
import { bytesToHex } from './shim/util.js';
import { concatBytes } from './shim/util.js';
import { EMPTY_BYTES } from './shim/util.js';
import { TEXT_DECODER } from './shim/util.js';
import { TEXT_ENCODER } from './shim/util.js';
import { toBytesView } from './shim/util.js';
export { base64ToBytes, bytesToBase64, bytesToHex, concatBytes, EMPTY_BYTES, TEXT_DECODER, TEXT_ENCODER, toBytesView };
//# sourceMappingURL=bytes.d.ts.map