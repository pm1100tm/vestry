import { useState } from 'react';
import type { PurchasePeriod } from '@/entities/purchase';
import { Button, TextField } from '@/shared/ui';

interface PurchasePeriodFormProps {
  period: PurchasePeriod;
  onChangePeriod: (period: PurchasePeriod) => void;
}

export function PurchasePeriodForm({ period, onChangePeriod }: PurchasePeriodFormProps) {
  const [draft, setDraft] = useState(period);
  const [appliedPeriod, setAppliedPeriod] = useState(period);
  // 뒤로 가기나 메뉴로 주소가 바뀌면 입력칸도 따라간다.
  if (appliedPeriod !== period) {
    setAppliedPeriod(period);
    setDraft(period);
  }

  return (
    <form
      className="flex flex-wrap items-end gap-2.5"
      role="search"
      aria-label="구매 기간"
      onSubmit={(event) => {
        event.preventDefault();
        onChangePeriod(draft);
      }}
    >
      <TextField
        type="date"
        label="시작일"
        value={draft.startOn ?? ''}
        max={draft.endOn}
        onValueChange={(startOn) => setDraft({ ...draft, startOn: startOn || undefined })}
      />
      <TextField
        type="date"
        label="종료일"
        value={draft.endOn ?? ''}
        min={draft.startOn}
        onValueChange={(endOn) => setDraft({ ...draft, endOn: endOn || undefined })}
      />
      <Button type="submit">조회</Button>
      <Button
        variant="secondary"
        onClick={() => {
          setDraft({});
          onChangePeriod({});
        }}
      >
        전체 기간
      </Button>
    </form>
  );
}
