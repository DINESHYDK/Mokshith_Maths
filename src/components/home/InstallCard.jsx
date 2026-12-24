import { useState } from 'react';
import { ChevronDown, Smartphone } from 'lucide-react';
import { askToInstall, useInstallState } from '../../pwa/install.js';

export const INSTALL_STEPS = {
  apple: ['Open this page in Safari', 'Tap the Share button', 'Choose Add to Home Screen'],
  menu: ['Open the browser menu', 'Tap Install app or Add to Home screen', 'Open the game from its new icon'],
};

/** Puts the game on the home screen. Hidden once it is there. */
export function InstallCard() {
  const state = useInstallState();
  const [open, setOpen] = useState(false);
  if (state === 'done' || state === 'none') return null;
  const steps = INSTALL_STEPS[state];
  return (
    <section className="install-card">
      <button type="button" onClick={() => (steps ? setOpen((o) => !o) : askToInstall())} aria-expanded={steps ? open : undefined}>
        <Smartphone size={24} strokeWidth={2.5} aria-hidden="true" />
        <span><b>Put Gully on your phone</b>Play even without internet</span>
        {steps ? <ChevronDown size={22} strokeWidth={2.75} aria-hidden="true" className={open ? 'is-open' : ''} /> : null}
      </button>
      {steps && open ? (
        <>
          <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {state === 'apple' ? <p>The new icon starts a fresh game. Stars earned in Safari stay in Safari.</p> : null}
        </>
      ) : null}
    </section>
  );
}
