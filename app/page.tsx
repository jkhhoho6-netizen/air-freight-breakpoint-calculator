"use client";

import { useMemo, useState } from "react";

type RateItem = {
  breakPoint: number;
  rate: number;
};

type RouteRate = {
  route: string;
  origin: string;
  destination: string;
  currency: string;
  rates: RateItem[];
};

type CalculationOption = {
  breakPoint: number;
  rate: number;
  billedWeight: number;
  totalCost: number;
  savingsComparedToBase: number;
  isBreakPointApplied: boolean;
};

const routeRates: RouteRate[] = [
  {
    route: "ICN-LAX",
    origin: "ICN",
    destination: "LAX",
    currency: "USD",
    rates: [
      { breakPoint: 45, rate: 6.0 },
      { breakPoint: 100, rate: 5.4 },
      { breakPoint: 300, rate: 3.2 },
      { breakPoint: 500, rate: 3.0 },
    ],
  },
  {
    route: "ICN-FRA",
    origin: "ICN",
    destination: "FRA",
    currency: "USD",
    rates: [
      { breakPoint: 45, rate: 5.8 },
      { breakPoint: 100, rate: 5.1 },
      { breakPoint: 300, rate: 4.6 },
      { breakPoint: 500, rate: 4.2 },
    ],
  },
];

function roundToTwo(num: number) {
  return Math.round(num * 100) / 100;
}

function findBaseRate(chargeableWeight: number, rates: RateItem[]) {
  let base = rates[0];

  for (const rate of rates) {
    if (chargeableWeight >= rate.breakPoint) {
      base = rate;
    }
  }

  return base;
}

export default function Home() {
  const [selectedRoute, setSelectedRoute] = useState("ICN-LAX");
  const [weight, setWeight] = useState("");
  const [hasCalculated, setHasCalculated] = useState(false);

  const selectedRouteData = routeRates.find((route) => route.route === selectedRoute)!;

  const result = useMemo(() => {
    const parsedWeight = Number(weight);

    if (!parsedWeight || parsedWeight < 45) {
      return null;
    }

    const sortedRates = [...selectedRouteData.rates].sort(
      (a, b) => a.breakPoint - b.breakPoint
    );

    const baseRate = findBaseRate(parsedWeight, sortedRates);
    const baseTotal = roundToTwo(parsedWeight * baseRate.rate);

    const allOptions: CalculationOption[] = sortedRates.map((rate) => {
      const billedWeight =
        rate.breakPoint > parsedWeight ? rate.breakPoint : parsedWeight;

      const totalCost = roundToTwo(billedWeight * rate.rate);

      return {
        breakPoint: rate.breakPoint,
        rate: rate.rate,
        billedWeight,
        totalCost,
        savingsComparedToBase: roundToTwo(baseTotal - totalCost),
        isBreakPointApplied: rate.breakPoint > parsedWeight,
      };
    });

    const baseOption = allOptions.find(
      (option) =>
        option.breakPoint === baseRate.breakPoint &&
        option.billedWeight === parsedWeight
    )!;

    const bestOption = [...allOptions].sort((a, b) => a.totalCost - b.totalCost)[0];

    return {
      chargeableWeight: parsedWeight,
      currency: selectedRouteData.currency,
      baseOption,
      bestOption,
      allOptions,
    };
  }, [weight, selectedRouteData]);

  const handleCalculate = () => {
    setHasCalculated(true);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-slate-900">
          Air Cargo Break-Point Calculator
        </h1>
        <p className="mt-2 text-slate-600">
          화주가 입력한 중량을 기준으로 어떤 Weight Break 적용이 유리한지 계산합니다.
        </p>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-black">
                Route
              </label>
              <select
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                className="w-full rounded-lg border border-slate-500 p-3 text-black placeholder:text-slate-500"
              >
                {routeRates.map((route) => (
                  <option key={route.route} value={route.route}>
                    {route.route}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Chargeable Weight (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="예: 220"
                className="w-full rounded-lg border border-slate-500 p-3 text-black placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleCalculate}
                className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700"
              >
                계산하기
              </button>
            </div>
          </div>

          {hasCalculated && !result && (
            <p className="mt-4 text-sm text-red-600">
              45kg 이상의 유효한 숫자를 입력하세요.
            </p>
          )}
        </div>

        {result && hasCalculated && (
          <div className="mt-8 rounded-2xl bg-white p-6 shadow">
            <h2 className="text-2xl font-bold text-slate-900">계산 결과</h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-900">기본 적용 운임</h3>
                <p className="mt-2 text-slate-700">
                  적용 Break: +{result.baseOption.breakPoint}kg
                </p>
                <p className="text-slate-700">
                  Rate: {result.baseOption.rate} {result.currency}/kg
                </p>
                <p className="text-slate-700">
                  Total: {result.baseOption.totalCost} {result.currency}
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <h3 className="font-semibold text-slate-900">추천 운임</h3>
                <p className="mt-2 text-slate-700">
                  추천 Break: +{result.bestOption.breakPoint}kg
                </p>
                <p className="text-slate-700">
                  Rate: {result.bestOption.rate} {result.currency}/kg
                </p>
                <p className="text-slate-700">
                  Billed Weight: {result.bestOption.billedWeight}kg
                </p>
                <p className="text-slate-700">
                  Total: {result.bestOption.totalCost} {result.currency}
                </p>
                <p className="mt-2 font-bold text-blue-700">
                  Savings:{" "}
                  {roundToTwo(
                    result.baseOption.totalCost - result.bestOption.totalCost
                  )}{" "}
                  {result.currency}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 text-lg font-bold text-black">
                전체 비교
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-200 text-black">
                      <th className="border border-slate-500 p-2 font-semibold text-black">Break</th>
                      <th className="border border-slate-500 p-2 font-semibold text-black">Rate</th>
                      <th className="border border-slate-500 p-2 font-semibold text-black">Billed Weight</th>
                      <th className="border border-slate-500 p-2 font-semibold text-black">Total Cost</th>
                      <th className="border border-slate-500 p-2 font-semibold text-black">
                        Savings vs Base
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.allOptions.map((option) => (
                      <tr key={option.breakPoint}>
                        <td className="border border-slate-500 p-2 text-center text-black">
                          +{option.breakPoint}
                        </td>
                        <td className="border border-slate-500 p-2 text-center text-black">
                          {option.rate} {result.currency}/kg
                        </td>
                        <td className="border border-slate-500 p-2 text-center text-black">
                          {option.billedWeight}kg
                        </td>
                        <td className="border border-slate-500 p-2 text-center text-black">
                          {option.totalCost} {result.currency}
                        </td>
                        <td className="border border-slate-500 p-2 text-center text-black">
                          {option.savingsComparedToBase} {result.currency}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-slate-700">
              This calculator is based on IATA TACT Rates. Actual rates offered by
              forwarders may be lower. Utilizing Break-Point savings is a fully
              legitimate and IATA-approved practice.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
