// Government, Population, Economy and Military: plain lists of facts.
// `other` is the compared country's data (comparison mode) or null. Rows with history get a trend chart (TrendChart.tsx).

import type { CountryData, Economy, Government, Military, NumberFact, Population, Trends } from "../../data/countryData";
import type { Better, DiffMode } from "./Compare";
import { BudgetChart } from "./BudgetChart";
import { FactRow } from "./FactRow";
import { dollars, percent, shortNumber } from "./formatData";
import { METRIC_HINTS } from "./hints";
import { SipriCredit } from "../SipriCredit";
import { TrendRow, trendOf, type TrendInput } from "./TrendChart";

interface NumberRowProps {
  label: string;
  fact: NumberFact | null;
  other: NumberFact | null | undefined; // undefined = not comparing
  format: (value: number) => string;
  mode?: DiffMode;
  better?: Better;
  trend?: TrendInput;
}

function NumberRow({ label, fact, other, format, mode, better, trend }: NumberRowProps) {
  return (
    <TrendRow
      label={label}
      trend={trend}
      row={(shownLabel) => (
        <FactRow
          label={shownLabel}
          hint={METRIC_HINTS[label]}
          value={fact === null ? null : format(fact.value)}
          year={fact?.year}
          source={fact?.source}
          compare={other === undefined ? undefined : { a: fact?.value ?? null, b: other?.value ?? null, format, mode, better }}
        />
      )}
    />
  );
}

export function GovernmentSection({ government, other }: { government: Government; other: CountryData | null }) {
  return (
    <>
      <FactRow
        label="Government type"
        value={government.type?.value ?? null}
        source={government.type?.source}
        compareText={other === null ? undefined : (other.government.type?.value ?? null)}
      />
      <FactRow
        label="Ruling party"
        value={government.rulingParty?.value ?? null}
        source={government.rulingParty?.source}
        compareText={other === null ? undefined : (other.government.rulingParty?.value ?? null)}
      />
      <FactRow
        label="Head of state"
        value={government.headOfState?.value ?? null}
        source={government.headOfState?.source}
        compareText={other === null ? undefined : (other.government.headOfState?.value ?? null)}
      />
      <FactRow
        label="Head of government"
        value={government.headOfGovernment?.value ?? null}
        source={government.headOfGovernment?.source}
        compareText={other === null ? undefined : (other.government.headOfGovernment?.value ?? null)}
      />
      <NumberRow
        label="Political stability"
        fact={government.politicalStability}
        other={other?.government.politicalStability}
        format={(v) => `${v.toFixed(0)} / 100`}
        mode="score"
      />
    </>
  );
}

function years(value: number): string {
  return `${value.toFixed(1)} years`;
}

function wholePercent(value: number): string {
  return percent(value, 0);
}

const AGE_ROWS = [
  { label: "Age 0–14", key: "under15" },
  { label: "Age 15–64", key: "from15to64" },
  { label: "Age 65+", key: "over65" },
] as const;

interface SectionProps {
  trends: Trends;
  other: CountryData | null;
}

export function PopulationSection({ population, trends, other }: SectionProps & { population: Population }) {
  const b = other?.population;
  const age = population.ageStructure;
  const otherAge = b?.ageStructure ?? null;
  return (
    <>
      <NumberRow
        label="Population"
        fact={population.total}
        other={b?.total}
        format={shortNumber}
        trend={trendOf("population", trends, other, shortNumber)}
      />
      <NumberRow
        label="Children per woman"
        fact={population.fertility}
        other={b?.fertility}
        format={(v) => v.toFixed(2)}
        trend={trendOf("fertility", trends, other, (v) => v.toFixed(2))}
      />
      <NumberRow
        label="Life expectancy"
        fact={population.lifeExpectancy}
        other={b?.lifeExpectancy}
        format={years}
        mode="years"
        trend={trendOf("lifeExpectancy", trends, other, years)}
      />
      <NumberRow
        label="Median age"
        fact={population.medianAge}
        other={b?.medianAge}
        format={years}
        mode="years"
        better="none"
      />
      {AGE_ROWS.map(({ label, key }) => (
        <FactRow
          key={key}
          label={label}
          value={age === null ? null : wholePercent(age[key])}
          year={age?.year}
          source={age?.source}
          compare={
            other === null
              ? undefined
              : { a: age?.[key] ?? null, b: otherAge?.[key] ?? null, format: wholePercent, mode: "points", better: "none" }
          }
        />
      ))}
      <NumberRow
        label="Population density"
        fact={population.density}
        other={b?.density}
        format={(v) => `${shortNumber(v)} per km²`}
        better="none"
      />
    </>
  );
}

export function EconomySection({ economy, trends, other }: SectionProps & { economy: Economy }) {
  const b = other?.economy;
  const rank = economy.gdpRank;
  return (
    <>
      <TrendRow
        label="GDP"
        trend={trendOf("gdp", trends, other, dollars)}
        row={(shownLabel) => (
          <FactRow
            label={shownLabel}
            hint={METRIC_HINTS.GDP}
            value={economy.gdp === null ? null : dollars(economy.gdp.value)}
            year={economy.gdp?.year}
            source={economy.gdp?.source}
            meta={rank && `#${rank.rank} of ${rank.of}`}
            compare={other === null ? undefined : { a: economy.gdp?.value ?? null, b: b?.gdp?.value ?? null, format: dollars }}
          />
        )}
      />
      <NumberRow
        label="GDP per capita"
        fact={economy.gdpPerCapita}
        other={b?.gdpPerCapita}
        format={dollars}
        trend={trendOf("gdpPerCapita", trends, other, dollars)}
      />
      <NumberRow
        label="GDP per capita (PPP)"
        fact={economy.gdpPerCapitaPpp}
        other={b?.gdpPerCapitaPpp}
        format={dollars}
        trend={trendOf("gdpPerCapitaPpp", trends, other, dollars)}
      />
      <NumberRow
        label="Real growth"
        fact={economy.growth}
        other={b?.growth}
        format={(v) => percent(v)}
        mode="points"
        trend={trendOf("growth", trends, other, (v) => percent(v))}
      />
      <NumberRow
        label="Inflation"
        fact={economy.inflation}
        other={b?.inflation}
        format={(v) => percent(v)}
        mode="points"
        better="lower"
        trend={trendOf("inflation", trends, other, (v) => percent(v))}
      />
      <NumberRow label="Central gov. debt" fact={economy.debtUsd} other={b?.debtUsd} format={dollars} better="lower" />
      <NumberRow
        label="Debt, % of GDP"
        fact={economy.debt}
        other={b?.debt}
        format={wholePercent}
        mode="points"
        better="lower"
      />
      <div className="data-group">
        <div className="data-group-title">Government budget</div>
        <BudgetChart budget={economy.budget} other={other === null ? undefined : other.economy.budget} />
      </div>
    </>
  );
}

// Factbook personnel can be a range ("1.1-1.2 million"): shown as the range, compared by its middle.
function personnelText(p: Military["personnel"]): string | null {
  if (p === null) {
    return null;
  }
  return p.low === p.high ? shortNumber(p.value) : `${shortNumber(p.low)}–${shortNumber(p.high)}`;
}

// More spending and more troops count as "stronger" (teal), like the rest of the panel; shares of GDP, of the
// budget and of the population have no better. Spending is SIPRI's: credited under the section (SipriCredit).
export function MilitarySection({ military, trends, other }: SectionProps & { military: Military }) {
  const b = other?.military;
  const personnel = military.personnel;
  return (
    <>
      <NumberRow label="Military spending" fact={military.spendingUsd} other={b?.spendingUsd} format={dollars} />
      <NumberRow label="Per person" fact={military.spendingPerPerson} other={b?.spendingPerPerson} format={dollars} />
      <NumberRow
        label="Share of GDP"
        fact={military.spending}
        other={b?.spending}
        format={(v) => percent(v)}
        mode="points"
        better="none"
        trend={trendOf("militarySpending", trends, other, (v) => percent(v))}
      />
      <NumberRow
        label="Share of gov. spending"
        fact={military.spendingGovShare}
        other={b?.spendingGovShare}
        format={(v) => percent(v)}
        mode="points"
        better="none"
      />
      <FactRow
        label="Active personnel"
        value={other === null ? personnelText(personnel) : personnel === null ? null : shortNumber(personnel.value)}
        year={personnel?.year}
        source={personnel?.source}
        compare={other === null ? undefined : { a: personnel?.value ?? null, b: b?.personnel?.value ?? null, format: shortNumber }}
      />
      {other === null && personnel !== null && <p className="fact-note">{personnel.note}</p>}
      <NumberRow
        label="Per 1,000 people"
        fact={military.personnelPer1000}
        other={b?.personnelPer1000}
        format={(v) => v.toFixed(1)}
        better="none"
      />
      <SipriCredit />
    </>
  );
}
