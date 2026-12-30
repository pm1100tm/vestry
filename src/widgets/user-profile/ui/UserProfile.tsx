import { useQuery } from '@tanstack/react-query';
import { userProfileQueryOptions } from '@/entities/user';
import { CURRENT_USER_ID } from '@/shared/config';
import { Button, Notice, Skeleton } from '@/shared/ui';

export function UserProfile() {
  const { data: profile, isError, refetch } = useQuery(userProfileQueryOptions(CURRENT_USER_ID));

  return (
    <section className="grid gap-5" aria-labelledby="user-profile-title">
      <h2 id="user-profile-title" className="text-lead font-bold">
        신상정보
      </h2>
      {profile ? (
        <dl className="border-t-[1.5px] border-ink">
          {[
            { label: '이름', value: profile.name },
            { label: '닉네임', value: profile.nickname },
            { label: '휴대전화', value: profile.mobilePhoneNumber },
          ].map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[7rem_1fr] border-b border-line py-4">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : isError ? (
        <Notice
          isUrgent
          title="신상정보를 불러오지 못했습니다"
          description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
          action={<Button onClick={() => void refetch()}>다시 불러오기</Button>}
        />
      ) : (
        <Skeleton height="11rem" />
      )}
    </section>
  );
}
