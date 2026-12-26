import { Gamepad2, Route } from 'lucide-react';
import { WORLDS, getGullyStage } from '../../engine/index.js';
import { GullyFace } from '../ui/Mascot.jsx';
import { ArcadeTab } from '../arcade/ArcadeTab.jsx';
import { GreetingCard } from './GreetingCard.jsx';
import { GullyTab } from './GullyTab.jsx';
import { MapTab } from './MapTab.jsx';
import './Home.css';

/** The three tabs. Every other screen opens on top and hides the tab bar. */
export function Home({ profile, settings, onSetting, tab, world, shieldBanner, quiet, onTab, onOpenWorlds, onOpenWall, onBack, onPlayLevel, onOpenArcade, onEditPlayer, onOpenAccount, onStartAgain, onSignedOut, onGreeted }) {
  const stage = getGullyStage(profile.worldProgress);
  const theme = WORLDS[world - 1];
  const tabs = [
    { id: 'map', label: 'Map', icon: <Route size={27} strokeWidth={2.5} aria-hidden="true" /> },
    { id: 'arcade', label: 'Arcade', icon: <Gamepad2 size={27} strokeWidth={2.5} aria-hidden="true" /> },
    { id: 'gully', label: 'Gully', icon: <span className="tab-gully"><GullyFace stage={stage} size={34} /></span> },
  ];

  return (
    <div className="home map-page" style={{ '--w': theme.color, '--w-ink': theme.ink }}>
      {tab === 'map' ? (
        <MapTab key={world} profile={profile} world={theme} shieldBanner={shieldBanner} onOpenWorlds={onOpenWorlds} onOpenWall={onOpenWall} onBack={onBack} onPlayLevel={onPlayLevel} />
      ) : tab === 'arcade' ? (
        <ArcadeTab profile={profile} onOpen={onOpenArcade} />
      ) : (
        <GullyTab profile={profile} settings={settings} onSetting={onSetting} onEditPlayer={onEditPlayer} onOpenAccount={onOpenAccount} onStartAgain={onStartAgain} onSignedOut={onSignedOut} />
      )}
      {shieldBanner || quiet ? null : <GreetingCard profile={profile} onSeen={onGreeted} />}
      <nav className="home-tabs" aria-label="Main" style={{ '--at': tabs.findIndex((t) => t.id === tab) }}>
        {tabs.map((t) => (
          <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => onTab(t.id)}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
