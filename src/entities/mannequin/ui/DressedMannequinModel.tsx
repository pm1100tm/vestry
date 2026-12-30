import { useEffect, useMemo } from 'react';
import { createBodyGeometry, createGarmentGeometry } from '../lib/mannequin-geometry';
import { createGarmentMaterial, createMannequinMaterial } from '../lib/studio-look';
import type { DressedGarment, DressedMannequin } from '../model/use-dressed-mannequin';

interface DisposableResource {
  dispose: () => void;
}

/** GPU 자원은 가비지 컬렉션되지 않으므로 바뀔 때마다 직접 해제한다. */
function useDisposable<TResource extends DisposableResource>(resource: TResource): TResource {
  useEffect(() => () => resource.dispose(), [resource]);
  return resource;
}

function GarmentMesh({ garment }: { garment: DressedGarment }) {
  const { asset, fitted, colorHex } = garment;
  const geometry = useDisposable(useMemo(() => createGarmentGeometry(fitted), [fitted]));
  const material = useDisposable(
    useMemo(() => createGarmentMaterial(asset.model, asset.textures, colorHex), [asset, colorHex]),
  );
  return <mesh geometry={geometry} material={material} castShadow receiveShadow />;
}

export function DressedMannequinModel({ mannequin }: { mannequin: DressedMannequin }) {
  const { bodyModel, bodyPositions, bodyShape, garments } = mannequin;
  const bodyGeometry = useDisposable(
    useMemo(() => createBodyGeometry(bodyModel, bodyPositions), [bodyModel, bodyPositions]),
  );
  const bodyMaterial = useDisposable(useMemo(() => createMannequinMaterial(), []));

  return (
    <group position-y={-bodyShape.floorHeight}>
      <mesh geometry={bodyGeometry} material={bodyMaterial} castShadow receiveShadow />
      {garments.map((garment) => (
        <GarmentMesh key={garment.asset.model.garmentId} garment={garment} />
      ))}
    </group>
  );
}
