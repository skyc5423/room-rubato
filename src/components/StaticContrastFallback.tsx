// A native reveal preserves the observation when the interactive notebook is unavailable.
export function StaticContrastFallback() {
  return <noscript>
    <details className="mt-4 rounded-lg border border-[#0042AF]/25 px-4 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2">다음 관찰: 두 배경에서 가운데 색 비교하기</summary>
      <p>왼쪽과 오른쪽의 가운데 사각형을 번갈아 보세요. 한쪽이 더 밝게 보이나요?</p>
      <svg viewBox="0 0 320 132" role="img" aria-label="어두운 배경과 밝은 배경에 가운데 사각형이 하나씩 있어요." className="my-3 block w-full max-w-md rounded-md">
        <rect width="158" height="132" fill="#28353A" />
        <rect x="162" width="158" height="132" fill="#E6DDC8" />
        <rect data-contrast-center="left" x="49" y="40" width="60" height="52" fill="#7e948c" />
        <rect data-contrast-center="right" x="211" y="40" width="60" height="52" fill="#7e948c" />
      </svg>
      <details className="border-t border-[#0042AF]/20">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2">가운데 두 색 확인하기</summary>
        <p className="pb-3">가운데 두 사각형은 같은 색이에요. 주변의 밝기가 다르면 가운데 색도 다르게 보일 수 있어요.</p>
      </details>
      <p className="pb-3">이 도식은 자바스크립트 없이 볼 수 있고, 답은 저장하지 않아요.</p>
    </details>
  </noscript>;
}
