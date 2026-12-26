import { useState } from "react";
import { Calculator } from "lucide-react";
import { formatPrice } from "../../utils/mapHelpers";

/** Interactive rental equivalent or mortgage payment planning widget. */
function PaymentCalculator({ price, isRent }) {
  const [downPct, setDownPct] = useState(20);
  const [ratePct, setRatePct] = useState(18);
  const [years, setYears] = useState(15);

  if (isRent) {
    const monthly = Math.round(price / 12);
    return (
      <div className="pd-panel pd-calc">
        <div className="pd-calc__head">
          <Calculator size={18} />
          <h3>Rental Cost Breakdown</h3>
        </div>
        <div className="pd-calc__big fh-tabular">
          {formatPrice(monthly)}
          <span> /month equivalent</span>
        </div>
        <div className="pd-calc__rows">
          <div>
            <span>Annual Rent</span>
            <strong className="fh-tabular">{formatPrice(price)}</strong>
          </div>
          <div>
            <span>6-Month Equivalent</span>
            <strong className="fh-tabular">{formatPrice(Math.round(price / 2))}</strong>
          </div>
        </div>
        <p className="pd-calc__note">
          Estimate only. Confirm agency, legal, or service fees directly with the lister.
        </p>
      </div>
    );
  }

  const downPayment = Math.round((price * downPct) / 100);
  const principal = Math.max(0, price - downPayment);
  const monthlyRate = ratePct / 100 / 12;
  const totalMonths = years * 12;
  const monthlyPayment =
    monthlyRate === 0
      ? Math.round(principal / totalMonths)
      : Math.round(
          (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
            (Math.pow(1 + monthlyRate, totalMonths) - 1)
        );

  return (
    <div className="pd-panel pd-calc">
      <div className="pd-calc__head">
        <Calculator size={18} />
        <h3>Estimated Monthly Payment</h3>
      </div>

      <div className="pd-calc__big fh-tabular">
        {formatPrice(monthlyPayment)}
        <span> /month</span>
      </div>

      <div className="pd-calc__controls">
        <label>
          <span>Down Payment ({downPct}% · {formatPrice(downPayment)})</span>
          <input
            type="range"
            min="10"
            max="70"
            step="5"
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
          />
        </label>

        <div className="pd-calc__two">
          <label>
            <span>Interest Rate (%)</span>
            <select value={ratePct} onChange={(e) => setRatePct(Number(e.target.value))}>
              {[12, 15, 18, 21, 24, 28].map((r) => (
                <option key={r} value={r}>{r}% p.a.</option>
              ))}
            </select>
          </label>
          <label>
            <span>Term (Years)</span>
            <select value={years} onChange={(e) => setYears(Number(e.target.value))}>
              {[5, 10, 15, 20, 25].map((y) => (
                <option key={y} value={y}>{y} years</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="pd-calc__note">
        Principal {formatPrice(principal)} over {years} years. For planning estimates only.
      </p>
    </div>
  );
}

export default PaymentCalculator;
