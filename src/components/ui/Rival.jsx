import './Rival.css';

const ART = import.meta.glob('../../assets/rivals/*.webp', { eager: true, import: 'default' });
const artOf = (name) => ART[`../../assets/rivals/${name}.webp`];

const nameOf = (world) => (world === 1 ? 'captain-carry' : `world-${String(world).padStart(2, '0')}`);

/** The picture file for a boss and mood, or the idle one. */
export const rivalArt = (world, mood = 'idle') => artOf(`${nameOf(world)}-${mood}`) ?? artOf(nameOf(world));

/**
 * The boss of a world. See docs/CHARACTER.md.
 * `mood` is idle, surprised, clap or proud. A boss without that picture keeps the idle one.
 */
export function Rival({ world, size, mood = 'idle' }) {
  return <img src={rivalArt(world, mood)} alt="" draggable="false" className="rival" style={{ width: size, height: size }} />;
}
