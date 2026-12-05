import Link from 'next/link';

export const metadata = {
  title: '데이터 저장·삭제 안내 | Room Rubato',
  description: '설문 응답, 관찰실 기록, 로그인 정보의 저장 위치와 삭제 범위를 확인하세요.',
};

export default function PrivacyPage() {
  return <article className="mx-auto max-w-3xl px-5 pb-20 pt-8 sm:pt-32 leading-7">
    <h1 className="text-3xl font-bold">데이터 저장·삭제 안내</h1>
    <p className="mt-4">설문 응답, 관찰실 기록, 로그인 계정은 따로 관리돼요. 한 곳에서 기록을 지워도 다른 곳의 기록이나 계정이 함께 지워지지는 않아요.</p>
    <p className="mt-3 rounded-xl border border-[#0042AF]/20 bg-white/60 p-4 text-sm"><strong>이 안내는 현재 기능을 설명해요.</strong> 보유기간·백업 파기와 계정 탈퇴 절차를 포함한 정식 개인정보 처리방침은 아직 확정되지 않았습니다. 공개 서비스 준비도 아직 끝나지 않았어요. 메모에는 민감한 개인정보를 입력하지 마세요.</p>

    <nav aria-label="저장·삭제 안내 목차" className="mt-6">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li><a href="#survey-data" className="inline-flex min-h-11 items-center underline underline-offset-4">설문 초기화 안내</a></li>
        <li><a href="#journal-data" className="inline-flex min-h-11 items-center underline underline-offset-4">관찰실 기록 삭제 안내</a></li>
        <li><a href="#account-data" className="inline-flex min-h-11 items-center underline underline-offset-4">계정과 회원 탈퇴</a></li>
        <li><a href="#data-purpose" className="inline-flex min-h-11 items-center underline underline-offset-4">이용 목적과 문의</a></li>
        <li><a href="#service-providers" className="inline-flex min-h-11 items-center underline underline-offset-4">외부 서비스</a></li>
      </ul>
    </nav>

    <section className="mt-9 border-t border-[#0042AF]/15 pt-6" aria-labelledby="survey-data">
      <h2 id="survey-data" className="text-xl font-semibold">설문과 오늘의 질문</h2>
      <h3 className="mt-5 font-semibold">어디에 저장되나요?</h3>
      <p className="mt-3">게스트의 응답은 이 브라우저에 저장됩니다. 로그인 후에는 계정 ID와 연결된 별도 프로필에 응답·응답시간·완료 상태·선택한 기본 정보가 저장됩니다. 계정 ID로 연결되므로 익명 데이터라고 볼 수는 없어요.</p>
      <h3 className="mt-5 font-semibold">초기화하면 무엇이 지워지나요?</h3>
      <p className="mt-3">계정 메뉴의 <strong>설문 프로필 초기화</strong>와 홈·취향 요약의 <strong>설문 응답 초기화</strong>는 분야별 응답·응답시간·요약, 오늘의 질문 선택과 추천 반응을 비웁니다.</p>
      <p className="mt-3"><strong>남는 것:</strong> 로그인 계정, 동의 기록, 관찰실 기록은 유지됩니다. 오래된 탭이 기록을 되살리지 않도록 빈 상태의 버전 정보는 남습니다. 백업까지 즉시 삭제한다는 의미는 아닙니다.</p>
      <h3 className="mt-5 font-semibold">복구 사본과 로그아웃</h3>
      <p className="mt-3">저장 오류가 나면 이 브라우저에 복구 사본이 남을 수 있어요. 복구 안내에서 내보내거나 사본을 지울 수 있습니다. 로그아웃만으로 브라우저 기록이 모두 지워지지는 않습니다.</p>
    </section>

    <section className="mt-9 border-t border-[#0042AF]/15 pt-6" aria-labelledby="journal-data">
      <h2 id="journal-data" className="text-xl font-semibold">관찰실 선택과 메모</h2>
      <h3 className="mt-5 font-semibold">어디에 저장되나요?</h3>
      <p className="mt-3">기본 저장 위치는 이 브라우저입니다. 메신저 안에서 열고 저장했다면, 같은 휴대폰이어도 다른 브라우저에는 이 기록이 안 보일 수 있어요. 로그인만으로 업로드하지 않으며, 계정 저장 버튼을 누르면 그때의 기록을 서버에 저장합니다. 자동 동기화가 아니므로 다른 기기에서는 서버 기록을 직접 불러와야 합니다.</p>
      <h3 className="mt-5 font-semibold">브라우저와 계정 기록 지우기</h3>
      <p className="mt-3">관찰실에서 기록을 지우면 우선 이 브라우저에서 삭제됩니다. 계정에도 저장했다면 서버 기록을 확인한 뒤 삭제된 상태를 다시 저장해야 서버에도 반영돼요. 서버 기록을 불러오기 전에 만들어지는 브라우저 복원 사본은 별도로 지워야 합니다.</p>
      <p className="mt-3">다른 기기에 남은 로컬 사본이나 이미 내보낸 파일은 원격으로 삭제되지 않습니다. 공용 기기에서는 사용 후 해당 사이트의 브라우저 데이터를 정리해 주세요.</p>
      <h3 className="mt-5 font-semibold">편집 중인 임시 사본</h3>
      <p className="mt-3">완료한 관찰실 기록을 편집하면 원본과 수정 내용의 임시 사본을 현재 탭에 보관합니다. 게스트와 계정별로 나뉘며 서버에 보내지 않습니다. 같은 탭에서 새로고침하거나 돌아왔을 때 직접 이어갈 수 있지만, 탭을 닫은 뒤의 복구는 보장하지 않습니다. 원본이 바뀌거나 삭제되면 임시 수정으로 덮어쓸 수 없어요.</p>
      <p className="mt-3">수정 저장·취소, 해당 기록 삭제 또는 임시 수정 버리기로 현재 탭의 사본을 지웁니다. 실패하면 안내가 표시되며 사본이 남을 수 있어요. 로그아웃은 다른 계정의 임시 수정을 숨길 뿐 사본을 모두 지우지는 않습니다. 다른 탭·기기의 사본도 원격으로 삭제하지 않습니다.</p>
      <Link className="mt-3 inline-flex min-h-11 items-center underline" href="/notes">관찰실 기록 관리하기</Link>
    </section>

    <section className="mt-9 border-t border-[#0042AF]/15 pt-6" aria-labelledby="account-data">
      <h2 id="account-data" className="text-xl font-semibold">로그인 계정과 회원 탈퇴</h2>
      <h3 className="mt-5 font-semibold">로그인 정보와 설문 기록</h3>
      <p className="mt-3">이메일 등 로그인 정보는 Supabase 인증 서비스가 관리합니다. Google 로그인으로 받은 정보와 로그인 세션은 설문 프로필과 별개입니다.</p>
      <h3 className="mt-5 font-semibold">탈퇴 준비 상태</h3>
      <p className="mt-3"><strong>현재 앱에는 회원 탈퇴 기능이 없습니다.</strong> 설문 초기화나 로그아웃을 회원 탈퇴로 안내하지 않습니다. 계정·동의·서버 기록·복구 사본의 처리 범위와 문의 경로가 정해지고 삭제 절차가 검증되기 전에는 탈퇴를 완료했다고 표시하지 않겠습니다.</p>
      <Link className="mt-3 inline-flex min-h-11 items-center underline" href="/account/withdrawal">회원 탈퇴 준비 상태 확인하기</Link>
    </section>
    <section className="mt-9 border-t border-[#0042AF]/15 pt-6" aria-labelledby="data-purpose">
      <h2 id="data-purpose" className="text-xl font-semibold">이용 목적과 문의</h2>
      <p className="mt-3">취향 응답과 관찰실 메모는 본인의 기록 저장·복원, 취향 요약과 탐색 기능을 제공하는 데 사용합니다. 서비스 연구·개선, 모델 학습이나 다른 이용자와의 통계 비교에 사용하지 않습니다.</p>
      <p className="mt-3">성별·연령대·직군은 새로 입력받지 않습니다. 이전에 입력한 정보가 있다면 기존 기록에 남을 수 있으며 설문 프로필 초기화 범위에 포함됩니다.</p>
      <h3 className="mt-5 font-semibold">문의하기</h3>
      <p className="mt-3">서비스·개인정보 문의: <a className="underline" href="mailto:sangmin5423@gmail.com">sangmin5423@gmail.com</a></p>
      <p className="mt-3 text-sm">문의할 때 비밀번호나 인증 코드는 보내지 마세요. 연락처를 통한 문의는 즉시 자동 삭제를 의미하지 않습니다.</p>
    </section>

    <section className="mt-9 border-t border-[#0042AF]/15 pt-6" aria-labelledby="service-providers">
      <h2 id="service-providers" className="text-xl font-semibold">페이지 제공과 외부 서비스</h2>
      <ul className="mt-3 list-disc space-y-3 pl-5">
        <li><strong>Vercel</strong>은 웹페이지와 정적 파일을 제공합니다. 접속 과정에서 IP 주소·브라우저 정보 같은 요청 정보가 서비스 운영 과정에서 처리될 수 있습니다.</li>
        <li><strong>Supabase</strong>는 로그인과 계정별 서버 기록을 처리합니다. 현재 데이터베이스 프로젝트의 설정 지역은 서울입니다. 이 설정이 인증·지원·로그 등 모든 처리와 전송이 국내에서만 이루어진다는 뜻은 아닙니다.</li>
        <li><strong>Google</strong> 로그인은 해당 버튼을 선택할 때 연결됩니다. 외부 기관·창작자 자료 링크를 열면 그 사이트로 이동하며, 해당 사이트의 개인정보 안내가 적용됩니다.</li>
      </ul>
      <p className="mt-3">글꼴과 작품 이미지는 이 사이트에서 제공합니다. 외부 영상 플레이어를 자동으로 불러오지 않습니다. 서비스 코드에는 별도의 이용자 분석·광고 추적 도구나 응답을 외부 AI로 전송하는 기능을 넣지 않았습니다. 이것이 호스팅·인증 제공자의 운영 로그까지 없다는 뜻은 아닙니다.</p>
      <p className="mt-3 text-sm">제공자별 처리 범위·국외 이전·로그 보유기간과 법적 고지 항목은 추가 확인이 필요합니다. 아래 제공자 문서가 Room Rubato의 정식 개인정보 처리방침을 대신하지 않습니다.</p>
      <ul className="mt-2 space-y-2 text-sm">
        <li><a className="underline" href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Vercel 개인정보 안내 ↗</a></li>
        <li><a className="underline" href="https://supabase.com/legal/customer-resources/data-processing-addendum" target="_blank" rel="noopener noreferrer">Supabase 고객 데이터 처리 문서 ↗</a></li>
        <li><a className="underline" href="https://supabase.com/docs/guides/platform/regions" target="_blank" rel="noopener noreferrer">Supabase 프로젝트 지역 안내 ↗</a></li>
      </ul>
      <p className="mt-3 text-xs">기능·프로젝트 설정 확인: 2026.11.12. 이용 목적과 저장·삭제 범위는 이 페이지의 각 항목을 함께 확인해 주세요.</p>
    </section>

    <Link className="mt-10 inline-flex min-h-11 items-center underline" href="/">홈으로 돌아가기</Link>
  </article>;
}
