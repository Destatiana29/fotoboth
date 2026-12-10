import React from 'react';

export default function LayoutPreviewThumb({ layout, selected = false }) {
  if (layout.isNewspaper) {
    return (
      <div
        className={`mx-auto flex items-center justify-center rounded-2xl border-2 p-2 transition-all ${
          selected
            ? 'border-[#493D48] bg-[#EFE8DA]'
            : 'border-[#493D48]/25 bg-[#EFE8DA]/90'
        }`}
        style={{ width: '98px', minHeight: '118px' }}
      >
        <div className="w-full rounded-lg border border-[#1E1B18]/40 bg-[#EFE8DA] p-1.5 text-[#1E1B18] shadow-sm">
          <div className="border-b border-[#1E1B18] pb-0.5 text-center font-serif text-[7px] font-bold tracking-tight">
            MARGAASIH
          </div>
          <div className="mt-1 aspect-[4/3] w-full border border-[#1E1B18]/40 bg-gradient-to-br from-[#d9d2c5] to-[#b5aea2]" />
          <div className="my-1 h-2 w-full bg-[#1E1B18]" />
          <div className="grid grid-cols-2 gap-1">
            <div className="aspect-[4/3] border border-[#1E1B18]/30 bg-[#cfC8bb]" />
            <div className="space-y-0.5 pt-0.5">
              <div className="h-1 w-full bg-[#1E1B18]/40" />
              <div className="h-0.5 w-full bg-[#1E1B18]/25" />
              <div className="h-0.5 w-4/5 bg-[#1E1B18]/25" />
              <div className="h-0.5 w-full bg-[#1E1B18]/25" />
              <div className="h-0.5 w-5/6 bg-[#1E1B18]/25" />
              <div className="mt-0.5 border border-[#1E1B18]/40 p-0.5">
                <div className="h-0.5 w-full bg-[#1E1B18]/35" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const slots = Array.from({ length: layout.photoCount });

  return (
    <div
      className={`mx-auto flex items-center justify-center rounded-2xl border-2 p-2.5 transition-all ${
        selected
          ? 'border-[#493D48] bg-[#FFF8F3]'
          : 'border-[#493D48]/20 bg-[#FFF8F3]/90'
      }`}
      style={{
        width: layout.cols === 1 && layout.rows >= 3 ? '78px' : layout.cols === 3 ? '126px' : '104px',
        minHeight: '116px',
        backgroundColor: layout.accent ? `${layout.accent}45` : '#FFD9E345',
      }}
    >
      <div className="w-full rounded-xl bg-white p-1.5 shadow-sm border border-[#493D48]/15">
        <div className="mb-1 flex justify-center">
          <span className="h-1 w-8 rounded-full bg-[#EEA6BA]/70" />
        </div>
        <div
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
          }}
        >
          {slots.map((_, idx) => (
            <div
              key={idx}
              className="rounded-[4px] bg-gradient-to-br from-[#FFD9E3]/70 via-[#FFF8F3] to-[#C5D6F5]/70 border border-[#493D48]/15"
              style={{
                aspectRatio: layout.isPolaroid ? '1 / 1' : '4 / 3',
              }}
            />
          ))}
        </div>
        <div className={`mt-1.5 flex justify-center ${layout.isPolaroid ? 'pb-2.5' : ''}`}>
          <span className="h-1 w-10 rounded-full bg-[#493D48]/25" />
        </div>
      </div>
    </div>
  );
}
