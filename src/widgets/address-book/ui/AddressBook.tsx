import { useState } from 'react';
import { useAddressStore, type Address, type AddressDraft } from '@/entities/address';
import { AddressForm } from '@/features/edit-address';
import { Button, ConfirmDialog, Notice, SideDrawer } from '@/shared/ui';

export function AddressBook() {
  const { addresses, addAddress, changeAddress, removeAddress } = useAddressStore();
  /** 'new' 는 새로 등록하는 중이라는 뜻이다. */
  const [editingAddress, setEditingAddress] = useState<Address | 'new' | null>(null);
  const [deletingAddress, setDeletingAddress] = useState<Address | null>(null);

  const saveAddress = (draft: AddressDraft) => {
    if (editingAddress === 'new') addAddress(draft);
    else if (editingAddress) changeAddress(editingAddress.addressId, draft);
    setEditingAddress(null);
  };

  return (
    <section className="grid gap-5" aria-labelledby="address-book-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="address-book-title" className="text-lead font-bold">
          주소록
          <span className="ml-2 font-normal text-ink-muted">{addresses.length}곳</span>
        </h2>
        <Button onClick={() => setEditingAddress('new')}>주소 등록</Button>
      </div>
      {addresses.length === 0 ? (
        <Notice
          title="등록한 주소가 없습니다"
          description="우리집, 엄마집처럼 알아보기 쉬운 별칭을 붙여 여러 곳을 등록할 수 있습니다."
        />
      ) : (
        <ul className="border-t-[1.5px] border-ink">
          {addresses.map((address) => {
            const { addressId, alias, postalCode, streetAddress, detailAddress } = address;
            return (
              <li
                key={addressId}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line py-4"
              >
                <div className="min-w-0 flex-[1_1_16rem]">
                  <h3 className="font-semibold">{alias}</h3>
                  <p>
                    ({postalCode}) {streetAddress} {detailAddress}
                  </p>
                </div>
                <div className="-mx-3 flex gap-1">
                  <Button
                    variant="quiet"
                    aria-label={`${alias} 수정`}
                    onClick={() => setEditingAddress(address)}
                  >
                    수정
                  </Button>
                  <Button
                    variant="quiet"
                    aria-label={`${alias} 삭제`}
                    onClick={() => setDeletingAddress(address)}
                  >
                    삭제
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <SideDrawer
        title={editingAddress === 'new' ? '주소 등록' : '주소 수정'}
        isOpen={editingAddress !== null}
        onClose={() => setEditingAddress(null)}
      >
        {editingAddress && (
          <AddressForm
            initialDraft={editingAddress === 'new' ? undefined : editingAddress}
            onSave={saveAddress}
          />
        )}
      </SideDrawer>
      <ConfirmDialog
        title="주소 삭제"
        description={`'${deletingAddress?.alias}' 주소를 삭제할까요? 되돌릴 수 없습니다.`}
        confirmLabel="삭제"
        isOpen={deletingAddress !== null}
        onConfirm={() => {
          if (deletingAddress) removeAddress(deletingAddress.addressId);
          setDeletingAddress(null);
        }}
        onCancel={() => setDeletingAddress(null)}
      />
    </section>
  );
}
