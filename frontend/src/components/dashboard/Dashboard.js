import React from 'react';
import MonthlyTrends from './modules/MonthlyTrends';
import CategoryAnalysis from './modules/CategoryAnalysis';
import MerchantAnalysis from './modules/MerchantAnalysis';
import { EssentialImpact, VolumeChange } from './modules/EssentialAndVolumeAnalysis';
import { PandemicPurchases, DailyHabits } from './modules/SpecializedAnalysis';
import FinancialAnalysis from './modules/FinancialAnalysis';
import AnalysisInsights from './modules/AnalysisInsights';
import { CategoryTable, MerchantTables } from './modules/DataTables';
import { money } from './chartKit';
import Icon from '../ui/Icon';
import { btnPrimary } from '../ui/buttons';

/** The four headline figures, set on rules rather than in cards. */
function FigureStrip({ a }) {
  const change = a.spendingChange2021;
  const items = [
    { label: 'Salary + spending, 2020', value: money(a.totalSpent2020), unit: 'PLN' },
    {
      label: 'Salary + spending, 2021',
      value: money(a.totalSpent2021),
      unit: 'PLN',
      note: `${change >= 0 ? '+' : ''}${change.toFixed(1)}% on 2020`,
    },
    { label: 'Rent share of salary, 2021', value: `${a.salaryVsRentAnalysis.rentPercentage2021.toFixed(1)}%` },
    { label: 'Transactions, 2020 to 2021', value: `${a.rawData2020.length + a.rawData2021.length}` },
  ];
  return (
    <dl className="grid grid-cols-2 border-y border-paper-rule lg:grid-cols-4">
      {items.map((it, i) => (
        <div
          key={it.label}
          className={`min-w-0 py-4 pr-3 ${i % 2 === 1 ? 'border-l border-paper-rule pl-4' : ''} ${
            i >= 2 ? 'border-t border-paper-rule lg:border-t-0' : ''
          } ${i === 2 ? 'lg:border-l lg:pl-4' : ''}`}
        >
          <dt className="text-[11px] uppercase leading-snug tracking-[0.14em] text-ink-600">{it.label}</dt>
          <dd className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-figure text-[1.05rem] leading-tight text-ink-900 sm:text-xl">{it.value}</span>
            {it.unit && <span className="text-xs text-ink-500">{it.unit}</span>}
          </dd>
          {it.note && <dd className="mt-0.5 font-figure text-[11px] text-ink-600">{it.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading your analysis</p>
      <div className="grid grid-cols-2 gap-px border-y border-paper-rule py-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2 pr-4">
            <div className="h-2.5 w-20 animate-pulse bg-ink-100" />
            <div className="h-5 w-28 animate-pulse bg-ink-100" />
          </div>
        ))}
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="border-t border-paper-rule pb-10 pt-6">
          <div className="h-4 w-64 max-w-full animate-pulse bg-ink-100" />
          <div className="mt-2 h-3 w-80 max-w-full animate-pulse bg-ink-100" />
          <div className="mt-5 h-60 animate-pulse border border-paper-rule bg-paper-light" />
        </div>
      ))}
    </div>
  );
}

function Notice({ icon, title, body, children }) {
  return (
    <div className="border-y border-paper-rule py-10" role={icon === 'alert' ? 'alert' : undefined}>
      <div className="flex max-w-xl gap-4">
        <span className="mt-0.5 text-signal-dark">
          <Icon name={icon} size={22} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-600">{body}</p>
          <div className="mt-5 flex flex-wrap gap-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders one dashboard section from the shared analytics. Every chart's
 * data and metrics are exactly what processDashboardData returns.
 */
export default function Dashboard({ section, data, onNavigate, onSignOut }) {
  const { status, analytics: a, error, reload } = data;

  if (status === 'loading') return <Skeleton />;

  if (status === 'error') {
    return (
      <Notice icon="alert" title={error.title} body={error.body}>
        {error.auth ? (
          <button type="button" className={btnPrimary} onClick={onSignOut}>
            Sign in again
          </button>
        ) : (
          <button type="button" className={btnPrimary} onClick={reload}>
            <Icon name="refresh" size={18} /> Try again
          </button>
        )}
      </Notice>
    );
  }

  if (status === 'empty') {
    return (
      <Notice
        icon="scan"
        title="No transactions yet"
        body="Scan a Bank Millennium statement and your spending analysis will appear here."
      >
        <button type="button" className={btnPrimary} onClick={() => onNavigate('scan')}>
          <Icon name="scan" size={18} /> Scan a statement
        </button>
      </Notice>
    );
  }

  switch (section) {
    case 'prices':
      return (
        <>
          <CategoryAnalysis categoryPriceChanges={a.categoryPriceChanges} />
          <EssentialImpact essentialCategoriesData={a.essentialCategoriesData} />
          <CategoryTable categoryPriceChanges={a.categoryPriceChanges} />
        </>
      );
    case 'habits':
      return (
        <>
          <VolumeChange volumeChangeData={a.volumeChangeData} />
          <PandemicPurchases pandemicPurchasesData={a.pandemicPurchasesData} />
          <DailyHabits highFrequencyConsumptionData={a.highFrequencyConsumptionData} />
        </>
      );
    case 'merchants':
      return (
        <>
          <MerchantAnalysis topFrequencyMerchants={a.topFrequencyMerchants} shopAnalysis={a.shopAnalysis} />
          <MerchantTables topFrequencyMerchants={a.topFrequencyMerchants} shopAnalysis={a.shopAnalysis} />
        </>
      );
    case 'overview':
    default:
      return (
        <>
          <FigureStrip a={a} />
          <div className="mt-2 [&>section:first-child]:border-t-0">
            <MonthlyTrends monthlyTrendData={a.monthlyTrendData} />
            <FinancialAnalysis salaryVsRentAnalysis={a.salaryVsRentAnalysis} />
            <AnalysisInsights
              spendingChange2021={a.spendingChange2021}
              topFrequencyMerchants={a.topFrequencyMerchants}
              shopAnalysis={a.shopAnalysis}
              pandemicPurchasesData={a.pandemicPurchasesData}
              highFrequencyConsumptionData={a.highFrequencyConsumptionData}
            />
          </div>
        </>
      );
  }
}
