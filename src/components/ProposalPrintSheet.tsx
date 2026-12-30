import {
  AUTHOR_CONTACTS,
  BOOTH_TEMPLATES,
  EXPO_VENUES,
  FLOOR_FINISHES,
  formatMoney,
} from '../domain/bomCalculator'
import { UI_DICTIONARY } from '../domain/i18n'
import type { BomSummary, BoothConfigState, Language } from '../domain/types'
import { QrCodeSvg } from './QrCodeSvg'

interface ProposalPrintSheetProps {
  config: BoothConfigState
  bom: BomSummary
  lang: Language
  shareUrl: string
  liveSnapshotDataUrl: string | null
}

export function ProposalPrintSheet({
  config,
  bom,
  lang,
  shareUrl,
  liveSnapshotDataUrl,
}: ProposalPrintSheetProps) {
  const copy = UI_DICTIONARY[lang]
  const tpl = BOOTH_TEMPLATES[config.size]
  const venue = EXPO_VENUES[config.venue]
  const floor = FLOOR_FINISHES[config.floorFinish]
  const renderPath =
    config.size === '9x12' || config.venue === 'ces_las_vegas'
      ? './renders/booth-9x12-ces.jpg'
      : './renders/booth-6x9-intersolar.jpg'

  const proposalCode = `EXP-${config.size.toUpperCase()}-${venue.currency}-${bom.ledCabinetCount}P25`
  const dateStr = new Date().toISOString().slice(0, 10)

  return (
    <div className="mx-auto w-full max-w-[210mm] bg-white p-6 text-slate-900 shadow-none">
      <div
        className="mb-4 h-2 w-full rounded-sm"
        style={{ backgroundColor: config.primaryColor }}
      />

      <header className="flex items-start justify-between border-b border-slate-200 pb-4">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-widest text-slate-500 uppercase">
            {copy.proposalDocBadge} · {proposalCode}
          </p>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">
            {copy.proposalTitle}
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            {config.brandName} · {config.tagline}
          </p>
        </div>
        <div className="shrink-0 text-right text-xs whitespace-nowrap">
          <div className="font-bold text-slate-900">{AUTHOR_CONTACTS.email}</div>
          <div className="text-slate-600">WhatsApp: {AUTHOR_CONTACTS.phoneDisplay}</div>
          <div className="font-mono text-[11px] text-slate-500">X: {AUTHOR_CONTACTS.xHandle}</div>
        </div>
      </header>

      <section className="mt-3 grid grid-cols-4 gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            {copy.proposalPreparedFor}
          </div>
          <div className="mt-0.5 font-bold text-slate-900">{config.brandName}</div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            {copy.proposalVenueLabel}
          </div>
          <div className="mt-0.5 font-bold text-slate-900">
            {lang === 'en' ? venue.shortEn : venue.shortZh} ({bom.currency})
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            {copy.proposalFootprintLabel}
          </div>
          <div className="mt-0.5 font-bold text-slate-900">
            {tpl.widthM}m x {tpl.depthM}m = {bom.floorAreaSqm} m² ({tpl.openSides}
            {copy.proposalOpenSidesSuffix})
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            {copy.proposalDateLabel}
          </div>
          <div className="mt-0.5 font-mono font-bold text-slate-900">{dateStr}</div>
        </div>
      </section>

      <section className="mt-3 grid grid-cols-2 gap-3">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
          {liveSnapshotDataUrl ? (
            <img
              src={liveSnapshotDataUrl}
              alt={copy.proposalLive3dCaption}
              className="h-36 w-full object-cover"
            />
          ) : (
            <div className="flex h-36 flex-col items-center justify-center bg-slate-900 px-4 text-center text-xs text-slate-200">
              <span className="font-mono text-sm font-bold text-sky-400">
                {tpl.widthM}m x {tpl.depthM}m x {config.trussHeightM}m 3D BIM
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                {lang === 'en' ? floor.nameEn : floor.nameZh} · {bom.ledCabinetCount}x P2.5 LED
              </span>
            </div>
          )}
          <div className="bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600">
            {copy.proposalLive3dCaption}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
          <img
            src={renderPath}
            alt={copy.proposalRenderCaption}
            className="h-36 w-full object-cover"
          />
          <div className="bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600">
            {copy.proposalRenderCaption}
          </div>
        </div>
      </section>

      <section className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px]">
        <div className="font-bold text-slate-800">{copy.proposalComplianceTitle}</div>
        <div className="mt-1 grid grid-cols-4 gap-2 text-slate-700">
          <div>
            <span className="text-slate-500">{copy.kpiTruss}:</span>{' '}
            <strong>{bom.totalTrussLinearM} m</strong>
          </div>
          <div>
            <span className="text-slate-500">P2.5 LED:</span>{' '}
            <strong>
              {bom.ledCabinetCount} cabs · {bom.ledResolutionPx}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Mains:</span>{' '}
            <strong>
              {bom.peakPowerKw} kW · {bom.recommendedMainsDrop}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Logistics:</span>{' '}
            <strong>
              {bom.shippingVolumeCbm} m³ · {bom.estimatedCrewHours} hrs
            </strong>
          </div>
        </div>
        <div className="mt-1 text-[10px] text-slate-500">
          {lang === 'en' ? venue.complianceEn : venue.complianceZh}
        </div>
      </section>

      <section className="mt-3">
        <table className="w-full border-collapse text-[10.5px]">
          <thead>
            <tr className="border-b-2 border-slate-900 bg-slate-100 text-left font-bold text-slate-800">
              <th className="px-2 py-1.5">{copy.proposalColSku}</th>
              <th className="px-2 py-1.5">{copy.proposalColItem}</th>
              <th className="px-2 py-1.5">{copy.proposalColFormula}</th>
              <th className="px-2 py-1.5 text-right">{copy.proposalColQty}</th>
              <th className="px-2 py-1.5 text-right">{copy.proposalColUnitRate}</th>
              <th className="px-2 py-1.5 text-right">{copy.proposalColSubtotal}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {bom.items.map((item) => (
              <tr key={item.sku}>
                <td className="px-2 py-1 font-mono text-[10px] font-semibold text-slate-600">
                  {item.sku}
                </td>
                <td className="px-2 py-1 font-medium text-slate-900">
                  {lang === 'en' ? item.nameEn : item.nameZh}
                </td>
                <td className="px-2 py-1 font-mono text-[9.5px] text-slate-500">
                  {item.geometricFormula}
                </td>
                <td className="px-2 py-1 text-right font-mono whitespace-nowrap">
                  {item.quantity} {item.unit}
                </td>
                <td className="px-2 py-1 text-right font-mono whitespace-nowrap">
                  {formatMoney(item.unitPrice, bom.symbol)}
                </td>
                <td className="px-2 py-1 text-right font-mono font-semibold whitespace-nowrap text-slate-900">
                  {formatMoney(item.subtotal, bom.symbol)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-900 bg-slate-900 text-white">
              <td colSpan={4} className="px-2.5 py-2 text-xs font-bold">
                {copy.proposalTotalRow}
              </td>
              <td className="px-2 py-2 text-right text-[10px] text-emerald-300">
                {copy.savingsBadgePrefix} {bom.estimatedSavingsPct}%
              </td>
              <td className="px-2.5 py-2 text-right font-mono text-sm font-extrabold">
                {formatMoney(bom.totalCost, bom.symbol)} {bom.currency}
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      <footer className="mt-3 flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center gap-3">
          <QrCodeSvg url={shareUrl} sizePx={116} />
          <div>
            <div className="text-xs font-bold text-slate-900">{copy.proposalQrScanTitle}</div>
            <p className="mt-0.5 max-w-md text-[10.5px] text-slate-600">{copy.proposalQrScanDesc}</p>
            <div className="mt-1 max-w-md truncate font-mono text-[9.5px] text-sky-700">
              {shareUrl}
            </div>
          </div>
        </div>
        <div className="text-right text-[10.5px] text-slate-600">
          <div className="font-bold text-slate-900">{copy.proposalSupplierFooter}</div>
          <div className="mt-0.5">
            Email: <strong>{AUTHOR_CONTACTS.email}</strong> · WhatsApp:{' '}
            <strong>{AUTHOR_CONTACTS.phoneDisplay}</strong>
          </div>
          <div>
            X: <strong>{AUTHOR_CONTACTS.xHandle}</strong> ({AUTHOR_CONTACTS.xUrl})
          </div>
        </div>
      </footer>
    </div>
  )
}
