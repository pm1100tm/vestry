type TypedArrayName = 'Int16Array' | 'Uint16Array' | 'Uint32Array' | 'Float32Array' | 'Uint8Array';

interface ArrayDescriptor {
  type: TypedArrayName;
  byteOffset: number;
  length: number;
}

const ARRAY_CONSTRUCTORS = { Int16Array, Uint16Array, Uint32Array, Float32Array, Uint8Array };
const HEADER_LENGTH_BYTES = 4;
const ALIGNMENT_BYTES = 4;

export type DecodedArray = Int16Array | Uint16Array | Uint32Array | Float32Array | Uint8Array;

export interface DecodedBinaryContainer<TMetadata> {
  metadata: TMetadata;
  getArray: <TArray extends DecodedArray>(arrayName: string) => TArray;
}

/** tools/avatar-assets/binary-container.ts 가 만든 파일을 읽는다. */
export function decodeBinaryContainer<TMetadata>(
  buffer: ArrayBuffer,
): DecodedBinaryContainer<TMetadata> {
  const headerByteLength = new DataView(buffer).getUint32(0, true);
  const headerText = new TextDecoder().decode(
    new Uint8Array(buffer, HEADER_LENGTH_BYTES, headerByteLength),
  );
  const header = JSON.parse(headerText) as {
    metadata: TMetadata;
    arrays: Record<string, ArrayDescriptor>;
  };
  const bodyStart =
    Math.ceil((HEADER_LENGTH_BYTES + headerByteLength) / ALIGNMENT_BYTES) * ALIGNMENT_BYTES;

  return {
    metadata: header.metadata,
    getArray: <TArray extends DecodedArray>(arrayName: string) => {
      const descriptor = header.arrays[arrayName];
      if (!descriptor) throw new Error(`바이너리에 "${arrayName}" 배열이 없습니다.`);
      const ArrayConstructor = ARRAY_CONSTRUCTORS[descriptor.type];
      return new ArrayConstructor(
        buffer,
        bodyStart + descriptor.byteOffset,
        descriptor.length,
      ) as DecodedArray as TArray;
    },
  };
}
