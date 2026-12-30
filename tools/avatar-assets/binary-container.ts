/**
 * 헤더(JSON) + 타입 배열들을 하나의 파일로 묶는 간단한 컨테이너.
 * 레이아웃: [헤더 길이 u32][헤더 JSON][4바이트 정렬 패딩][버퍼들...]
 * 읽는 쪽은 src/shared/lib/binary-container 에 있다.
 */
export type PackableArray = Int16Array | Uint16Array | Uint32Array | Float32Array | Uint8Array;

const ALIGNMENT_BYTES = 4;

const alignOffset = (offset: number) => Math.ceil(offset / ALIGNMENT_BYTES) * ALIGNMENT_BYTES;

export function encodeBinaryContainer(
  metadata: Record<string, unknown>,
  arrays: Record<string, PackableArray>,
): Buffer {
  const arrayEntries = Object.entries(arrays);
  const descriptors: Record<string, { type: string; byteOffset: number; length: number }> = {};
  let bodyOffset = 0;
  for (const [arrayName, array] of arrayEntries) {
    descriptors[arrayName] = {
      type: array.constructor.name,
      byteOffset: bodyOffset,
      length: array.length,
    };
    bodyOffset = alignOffset(bodyOffset + array.byteLength);
  }

  const headerJson = Buffer.from(JSON.stringify({ metadata, arrays: descriptors }), 'utf8');
  const bodyStart = alignOffset(4 + headerJson.byteLength);
  const output = Buffer.alloc(bodyStart + bodyOffset);
  output.writeUInt32LE(headerJson.byteLength, 0);
  headerJson.copy(output, 4);
  for (const [arrayName, array] of arrayEntries) {
    Buffer.from(array.buffer, array.byteOffset, array.byteLength).copy(
      output,
      bodyStart + descriptors[arrayName].byteOffset,
    );
  }
  return output;
}
