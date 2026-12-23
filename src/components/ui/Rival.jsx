import './Rival.css';

const ART = import.meta.glob('../../assets/rivals/*.webp', { eager: true, import: 'default' });
const artOf = (name) => ART[`../../assets/rivals/${name}.webp`];

const idleOf = (world) => artOf(world === 1 ? 'captain-carry-idle' : `world-${String(world).padStart(2, '0')}`);

/**
 * The boss of a world. See docs/CHARACTER.md.
 * `mood` is idle, surprised, clap or proud. Only Captain Carry has the extra pictures; the others keep their idle one.
 */
export function Rival({ world, size, mood = 'idle' }) {
  const src = (world === 1 && artOf(`captain-carry-${mood}`)) || idleOf(world);
  return <img src={src} alt="" draggable="false" className="rival" style={{ width: size, height: size }} />;
}
