import { useState } from 'react';
import type { AddressDraft } from '@/entities/address';
import { Button, TextField } from '@/shared/ui';

interface AddressFormProps {
  initialDraft?: AddressDraft;
  onSave: (draft: AddressDraft) => void;
}

const EMPTY_DRAFT: AddressDraft = {
  alias: '',
  postalCode: '',
  streetAddress: '',
  detailAddress: '',
};
const NOT_BLANK = { pattern: '.*\\S.*', title: '빈칸이 아닌 글자를 넣어 주세요' };

export function AddressForm({ initialDraft = EMPTY_DRAFT, onSave }: AddressFormProps) {
  const [draft, setDraft] = useState(initialDraft);
  const changeDraft = (changes: Partial<AddressDraft>) =>
    setDraft((currentDraft) => ({ ...currentDraft, ...changes }));

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          alias: draft.alias.trim(),
          postalCode: draft.postalCode,
          streetAddress: draft.streetAddress.trim(),
          detailAddress: draft.detailAddress.trim(),
        });
      }}
    >
      <TextField
        label="별칭"
        placeholder="예: 우리집, 엄마집"
        value={draft.alias}
        onValueChange={(alias) => changeDraft({ alias })}
        required
        {...NOT_BLANK}
        maxLength={20}
        autoComplete="off"
      />
      <TextField
        label="우편번호"
        placeholder="숫자 5자리"
        value={draft.postalCode}
        onValueChange={(postalCode) => changeDraft({ postalCode })}
        required
        pattern="\d{5}"
        title="숫자 5자리를 넣어 주세요"
        maxLength={5}
        inputMode="numeric"
        autoComplete="postal-code"
      />
      <TextField
        label="주소"
        placeholder="예: 서울 중구 세종대로 110"
        value={draft.streetAddress}
        onValueChange={(streetAddress) => changeDraft({ streetAddress })}
        required
        {...NOT_BLANK}
        maxLength={100}
        autoComplete="address-line1"
      />
      <TextField
        label="상세 주소 (선택)"
        placeholder="예: 101동 1203호"
        value={draft.detailAddress}
        onValueChange={(detailAddress) => changeDraft({ detailAddress })}
        maxLength={100}
        autoComplete="address-line2"
      />
      <Button type="submit" size="large" isFullWidth>
        저장
      </Button>
    </form>
  );
}
