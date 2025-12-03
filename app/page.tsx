"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface DealResults {
  noi: number;
  capRate: number;
  monthlyPayment: number;
  monthlyCashFlow: number;
  cashOnCash: number;
  dscr: number;
  annualRent: number;
  taxes: number;
  insurance: number;
  otherExp: number;
}

export default function Home() {
  // 🔹 Inputs
  const [dealName, setDealName] = useState("");
  const [price, setPrice] = useState("");
  const [downPct, setDownPct] = useState("25");
  const [interest, setInterest] = useState("7");
  const [years, setYears] = useState("30");

  const [rentMode, setRentMode] = useState<"annual" | "monthly">("annual");
  const [annualRent, setAnnualRent] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");

  const [taxes, setTaxes] = useState("");
  const [insurance, setInsurance] = useState("");
  const [otherExp, setOtherExp] = useState("");

  // 🔹 Results
  const [results, setResults] = useState<DealResults | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function analyze() {
    const P = Number(price);
    const DPct = Number(downPct) / 100;
    const rate = Number(interest) / 100;
    const termYears = Number(years);

    // Rent handling: annual vs monthly
    let annualRentNum: number;
    if (rentMode === "annual") {
      annualRentNum = Number(annualRent);
    } else {
      const mRent = Number(monthlyRent);
      annualRentNum = mRent * 12;
    }

    const taxesNum = Number(taxes) || 0;
    const insNum = Number(insurance) || 0;
    const otherNum = Number(otherExp) || 0;

    // Basic validation
    if (!P || !annualRentNum || !termYears || !rate) {
      alert(
        "Please fill in purchase price, rent, interest rate, and loan term (years)."
      );
      return;
    }

    // 🔹 Real estate math
    const annualExpenses = taxesNum + insNum + otherNum;
    const annualNOI = annualRentNum - annualExpenses;

    const downPayment = P * DPct;
    const loanAmount = P - downPayment;

    const r = rate / 12;
    const n = termYears * 12;

    const monthlyPayment =
      (loanAmount * r) / (1 - Math.pow(1 + r, -n));

    const monthlyNOI = annualNOI / 12;
    const monthlyCashFlow = monthlyNOI - monthlyPayment;
    const annualCashFlow = monthlyCashFlow * 12;

    const cashOnCash = annualCashFlow / downPayment;
    const capRate = annualNOI / P;
    const annualDebtService = monthlyPayment * 12;
    const dscr = annualNOI / annualDebtService;

    setResults({
      noi: annualNOI,
      capRate,
      monthlyPayment,
      monthlyCashFlow,
      cashOnCash,
      dscr,
      annualRent: annualRentNum,
      taxes: taxesNum,
      insurance: insNum,
      otherExp: otherNum,
    });
  }

  async function saveDeal() {
    if (!results) return;
    if (!price) {
      alert("Price is missing.");
      return;
    }

    try {
      setIsSaving(true);

      const { error } = await supabase.from("deals").insert({
        deal_name: dealName || null,
        price: Number(price),
        down_pct: Number(downPct),
        interest: Number(interest),
        years: Number(years),
        annual_rent: results.annualRent,
        taxes: results.taxes,
        insurance: results.insurance,
        other_exp: results.otherExp,
        noi: results.noi,
        cap_rate: results.capRate,
        monthly_payment: results.monthlyPayment,
        monthly_cash_flow: results.monthlyCashFlow,
        cash_on_cash: results.cashOnCash,
        dscr: results.dscr,
      });

      if (error) {
        console.error(error);
        alert("Error saving deal: " + error.message);
      } else {
        alert("Deal saved successfully!");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center bg-slate-100 px-4 py-6">
      <div className="w-full max-w-xl bg-white shadow rounded-lg p-4 sm:p-6 space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold text-center">
          Multifamily Deal Analyzer
        </h1>
        <p className="text-sm text-slate-600 text-center">
          Quickly see cap rate, cash flow, cash-on-cash return, and DSCR for
          your deal.
        </p>

        {/* Deal Name */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Deal Name (optional)
          </label>
          <input
            type="text"
            value={dealName}
            onChange={e => setDealName(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder='e.g. "9410 Main St – Bakery"'
          />
        </div>

        {/* Purchase Price */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Purchase Price ($)
          </label>
          <input
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="750000"
          />
        </div>

        {/* Down Payment */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Down Payment (%)
          </label>
          <input
            type="number"
            value={downPct}
            onChange={e => setDownPct(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="25"
          />
          <p className="text-xs text-slate-500 mt-1">
            Typical investment loans use 20–30% down.
          </p>
        </div>

        {/* Loan Terms */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Interest Rate (%)
            </label>
            <input
              type="number"
              value={interest}
              onChange={e => setInterest(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="7"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Loan Term (years)
            </label>
            <input
              type="number"
              value={years}
              onChange={e => setYears(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="30"
            />
          </div>
        </div>

        {/* Rent Mode Toggle */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Rent Input Type
          </label>
          <div className="flex gap-2 text-sm">
            <button
              type="button"
              onClick={() => setRentMode("annual")}
              className={`flex-1 border rounded px-3 py-2 ${
                rentMode === "annual"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700"
              }`}
            >
              Annual Rent
            </button>
            <button
              type="button"
              onClick={() => setRentMode("monthly")}
              className={`flex-1 border rounded px-3 py-2 ${
                rentMode === "monthly"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700"
              }`}
            >
              Monthly Rent
            </button>
          </div>
        </div>

        {/* Rent Inputs */}
        {rentMode === "annual" ? (
          <div>
            <label className="block text-sm font-medium mb-1">
              Annual Rent ($)
            </label>
            <input
              type="number"
              value={annualRent}
              onChange={e => setAnnualRent(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="50000"
            />
            <p className="text-xs text-slate-500 mt-1">
              Sum of all rent collected in a year.
            </p>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium mb-1">
              Monthly Rent ($)
            </label>
            <input
              type="number"
              value={monthlyRent}
              onChange={e => setMonthlyRent(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="4200"
            />
            <p className="text-xs text-slate-500 mt-1">
              We&apos;ll automatically convert this to annual rent.
            </p>
          </div>
        )}

        {/* Expenses */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Taxes / year ($)
            </label>
            <input
              type="number"
              value={taxes}
              onChange={e => setTaxes(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="6000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Insurance / year ($)
            </label>
            <input
              type="number"
              value={insurance}
              onChange={e => setInsurance(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="1800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Other Exp. / year ($)
            </label>
            <input
              type="number"
              value={otherExp}
              onChange={e => setOtherExp(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="2000"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 mt-2">
          <button
            onClick={analyze}
            className="flex-1 bg-slate-900 text-white font-semibold py-2 rounded hover:bg-slate-800 text-sm"
          >
            Analyze Deal
          </button>

          <button
            onClick={saveDeal}
            disabled={!results || isSaving}
            className={`flex-1 font-semibold py-2 rounded text-sm ${
              results
                ? "bg-emerald-600 text-white hover:bg-emerald-500"
                : "bg-slate-300 text-slate-600 cursor-not-allowed"
            }`}
          >
            {isSaving ? "Saving..." : "Save Deal"}
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="mt-4 border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50 text-sm">
            <h2 className="text-base sm:text-lg font-semibold mb-1">
              {dealName ? `Deal Results – ${dealName}` : "Deal Results"}
            </h2>

            <p>
              <span className="font-medium">Annual Rent:</span>{" "}
              ${results.annualRent.toFixed(0)}
            </p>

            <p>
              <span className="font-medium">Annual NOI:</span>{" "}
              ${results.noi.toFixed(0)}
              <span className="text-xs text-slate-500">
                {" "}
                (Income – operating expenses)
              </span>
            </p>

            <p>
              <span className="font-medium">Cap Rate:</span>{" "}
              {(results.capRate * 100).toFixed(2)}%
              <span className="text-xs text-slate-500">
                {" "}
                (NOI ÷ purchase price)
              </span>
            </p>

            <p>
              <span className="font-medium">Monthly Mortgage:</span>{" "}
              ${results.monthlyPayment.toFixed(0)}
            </p>

            <p>
              <span className="font-medium">Monthly Cash Flow:</span>{" "}
              ${results.monthlyCashFlow.toFixed(0)}
              <span className="text-xs text-slate-500">
                {" "}
                (NOI ÷ 12 – mortgage)
              </span>
            </p>

            <p>
              <span className="font-medium">Cash-on-Cash Return:</span>{" "}
              {(results.cashOnCash * 100).toFixed(2)}%
              <span className="text-xs text-slate-500">
                {" "}
                (Annual cash flow ÷ cash invested)
              </span>
            </p>

            <p>
              <span className="font-medium">DSCR:</span>{" "}
              {results.dscr.toFixed(2)}
              <span className="text-xs text-slate-500">
                {" "}
                (NOI ÷ annual debt service)
              </span>
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
