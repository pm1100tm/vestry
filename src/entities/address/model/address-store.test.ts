import { beforeEach, describe, expect, it } from 'vitest';
import { useAddressStore, type AddressDraft } from './address-store';

const myHome: AddressDraft = {
  alias: '우리집',
  postalCode: '04524',
  streetAddress: '서울 중구 세종대로 110',
  detailAddress: '101호',
};
const motherHome: AddressDraft = { ...myHome, alias: '엄마집', detailAddress: '' };

const getAddresses = () => useAddressStore.getState().addresses;

describe('useAddressStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAddressStore.setState(useAddressStore.getInitialState(), true);
  });

  it('별칭을 붙인 주소를 여러 개 등록하고 유저별 키에 저장한다', () => {
    const { addAddress } = useAddressStore.getState();
    addAddress(myHome);
    addAddress(motherHome);
    expect(getAddresses()).toMatchObject([myHome, motherHome]);
    expect(new Set(getAddresses().map(({ addressId }) => addressId)).size).toBe(2);
    expect(JSON.parse(localStorage.getItem('user00000001_addresses')!).state.addresses).toEqual(
      getAddresses(),
    );
  });

  it('고른 주소만 고친다', () => {
    const { addAddress, changeAddress } = useAddressStore.getState();
    addAddress(myHome);
    addAddress(motherHome);
    changeAddress(getAddresses()[1].addressId, { ...motherHome, alias: '본가' });
    expect(getAddresses().map(({ alias }) => alias)).toEqual(['우리집', '본가']);
  });

  it('고른 주소만 지운다', () => {
    const { addAddress, removeAddress } = useAddressStore.getState();
    addAddress(myHome);
    addAddress(motherHome);
    removeAddress(getAddresses()[0].addressId);
    expect(getAddresses().map(({ alias }) => alias)).toEqual(['엄마집']);
  });
});
