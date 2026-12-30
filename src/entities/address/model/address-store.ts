import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CURRENT_USER_ID } from '@/shared/config';
import { createTimestampId } from '@/shared/lib/timestamp-id';

export interface AddressDraft {
  /** 우리집, 엄마집처럼 유저가 붙인 이름 */
  alias: string;
  postalCode: string;
  streetAddress: string;
  /** 없으면 빈 문자열 */
  detailAddress: string;
}

export interface Address extends AddressDraft {
  addressId: string;
}

interface AddressState {
  addresses: Address[];
  addAddress: (draft: AddressDraft) => void;
  changeAddress: (addressId: string, draft: AddressDraft) => void;
  removeAddress: (addressId: string) => void;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      addresses: [],
      addAddress: (draft) =>
        set(({ addresses }) => {
          const addressId = createTimestampId((timestampId) =>
            addresses.some((address) => address.addressId === timestampId),
          );
          return { addresses: [...addresses, { addressId, ...draft }] };
        }),
      changeAddress: (addressId, draft) =>
        set(({ addresses }) => ({
          addresses: addresses.map((address) =>
            address.addressId === addressId ? { addressId, ...draft } : address,
          ),
        })),
      removeAddress: (addressId) =>
        set(({ addresses }) => ({
          addresses: addresses.filter((address) => address.addressId !== addressId),
        })),
    }),
    { name: `${CURRENT_USER_ID}_addresses`, version: 1 },
  ),
);
