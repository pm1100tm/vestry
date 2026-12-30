import { useState } from 'react';
import {
  MannequinStage,
  STAGE_FLOOR_MARGIN_CM,
  STAGE_VISIBLE_HEIGHT_CM,
  type ViewAngle,
  type ViewAngleRequest,
} from '@/entities/mannequin';
import { PRODUCT_TARGET_GENDER_LABELS, type Product } from '@/entities/product';
import { OutfitCompanionPicker } from '@/features/coordinate-outfit';
import { BodyMeasurementForm, HeightTapeSlider } from '@/features/edit-body-measurements';
import {
  ColorSwatchGroup,
  SizeSelector,
  type ProductOptionSelection,
} from '@/features/select-product-option';
import { FITTING_ROOM_SECTION_ID } from '@/shared/config';
import { prefersReducedMotion } from '@/shared/lib/react-hooks';
import { Button, ErrorBoundary, Notice } from '@/shared/ui';
import { useFittingSession } from '../model/use-fitting-session';
import { FitReport } from './FitReport';
import styles from './FittingRoom.module.css';
import { StageToolbar } from './StageToolbar';

interface FittingRoomProps {
  product: Product;
  optionSelection: ProductOptionSelection;
}

export function FittingRoom({ product, optionSelection }: FittingRoomProps) {
  const { selectedColor, selectedSize, selectColor, selectSize } = optionSelection;
  const session = useFittingSession({ product, selectedColor, selectedSize });
  const { measurements, mannequin, partFits, recommendation } = session;

  const [isAutoRotating, setIsAutoRotating] = useState(() => !prefersReducedMotion());
  const [zoom, setZoom] = useState(1);
  const [viewAngleRequest, setViewAngleRequest] = useState<ViewAngleRequest | null>(null);

  const requestViewAngle = (angle: ViewAngle) => {
    setIsAutoRotating(false);
    setViewAngleRequest((previous) => ({ angle, requestId: (previous?.requestId ?? 0) + 1 }));
  };

  const isOtherGenderProduct =
    product.targetGender !== 'unisex' && product.targetGender !== measurements.gender;
  const stageMessage = !mannequin
    ? '마네킹을 세우는 중'
    : session.isLoadingOutfit
      ? '옷을 가져오는 중'
      : null;
  const stageLabel = [
    `키 ${measurements.heightCm}cm, 몸무게 ${measurements.weightKg}kg인`,
    `${PRODUCT_TARGET_GENDER_LABELS[measurements.gender]} 체형의 회색 마네킹.`,
    session.isDressed
      ? `${product.name} ${selectedColor.name} ${selectedSize.sizeName} 사이즈를 입고 있음.`
      : '옷을 벗은 상태.',
  ].join(' ');

  return (
    <section
      id={FITTING_ROOM_SECTION_ID}
      className={styles.room}
      aria-labelledby="fitting-room-title"
    >
      <div className={styles.intro}>
        <h2 id="fitting-room-title" className={styles.title}>
          내 몸에 입혀보기
        </h2>
        <p>치수를 넣으면 마네킹이 내 체형으로 바뀝니다. 마네킹을 끌면 원하는 쪽으로 돌아갑니다.</p>
      </div>

      <div className={styles.body}>
        <h3 className={styles.panelTitle}>내 치수</h3>
        <BodyMeasurementForm estimatedGirthsCm={session.girthsCm} />
      </div>

      <div className={styles.stageColumn}>
        <div className={styles.stage}>
          <ErrorBoundary
            fallback={
              <div className={styles.stageNotice}>
                <Notice
                  isUrgent
                  title="3D 화면을 열 수 없습니다"
                  description="브라우저 설정에서 하드웨어 가속을 켜거나 다른 브라우저로 열어 주세요."
                />
              </div>
            }
          >
            <MannequinStage
              mannequin={mannequin}
              isAutoRotating={isAutoRotating}
              zoom={zoom}
              canTilt
              viewAngleRequest={viewAngleRequest}
              onDragStart={() => setIsAutoRotating(false)}
              label={stageLabel}
            />
          </ErrorBoundary>
          {zoom === 1 && (
            <div className={styles.tape}>
              <HeightTapeSlider
                stageHeightCm={STAGE_VISIBLE_HEIGHT_CM}
                floorMarginCm={STAGE_FLOOR_MARGIN_CM}
              />
            </div>
          )}
          {session.hasError ? (
            <div className={styles.stageNotice}>
              <Notice
                isUrgent
                title="3D 파일을 받지 못했습니다"
                description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
                action={<Button onClick={session.retry}>다시 받기</Button>}
              />
            </div>
          ) : (
            stageMessage && (
              <p className={styles.stageMessage} role="status">
                {stageMessage}
              </p>
            )
          )}
        </div>
        <StageToolbar
          isAutoRotating={isAutoRotating}
          isDressed={session.isDressed}
          zoom={zoom}
          onToggleAutoRotation={setIsAutoRotating}
          onToggleDressed={session.setIsDressed}
          onSelectViewAngle={requestViewAngle}
          onChangeZoom={setZoom}
        />
      </div>

      <div className={styles.outfit}>
        <h3 className={styles.panelTitle}>{product.name}</h3>
        {isOtherGenderProduct && (
          <p className={styles.genderNotice}>
            {PRODUCT_TARGET_GENDER_LABELS[product.targetGender]}용으로 만든 옷이라 어깨와 기장이
            다르게 보일 수 있습니다.
          </p>
        )}
        <ColorSwatchGroup
          colors={product.colors}
          selectedColor={selectedColor}
          onSelectColor={selectColor}
        />
        <SizeSelector
          sizes={product.sizes}
          selectedSize={selectedSize}
          recommendedSizeName={recommendation?.sizeName}
          onSelectSize={selectSize}
        />
        {partFits && recommendation && (
          <FitReport
            partFits={partFits}
            recommendation={recommendation}
            selectedSizeName={selectedSize.sizeName}
            onSelectSize={selectSize}
          />
        )}
        <OutfitCompanionPicker
          companionGroups={session.companionGroups}
          wornCompanions={session.wornCompanions}
          onToggleCompanion={session.toggleWornCompanion}
        />
      </div>
    </section>
  );
}
