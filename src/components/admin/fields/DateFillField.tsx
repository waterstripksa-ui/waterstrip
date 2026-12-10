/**
 * A date picker that writes the written-out date fields for the admin, in
 * Arabic and English (src/lib/content/autofill.ts).
 *
 * It fills the text fields rather than replacing them: those stay editable for
 * the dates a picker cannot express, such as a year alone ("2025") or a month
 * range ("يونيو – يوليو"). The picked value itself is not stored.
 */
import { useId, useState } from 'react';

interface Props {
  label?: string;
  hint: string;
  /** `YYYY-MM-DD` to start from, read back from the saved text; `''` if none. */
  initial?: string;
  onPick: (iso: string) => void;
}

export function DateFillField({ label = 'تعبئة التاريخ', hint, initial = '', onPick }: Props) {
  const id = useId();
  const [value, setValue] = useState(initial);

  return (
    <div className="form__field">
      <label className="form__label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          if (e.target.value) onPick(e.target.value);
        }}
        aria-describedby={`${id}-hint`}
        dir="ltr"
      />
      <p className="form__hint" id={`${id}-hint`}>
        {hint}
      </p>
    </div>
  );
}
