import gully from '../../assets/gully/stage-01-win.webp';

/** Draws the login card on the phone. It is never sent anywhere. Returns a picture address for <img> and saving. */
export async function drawLoginCard({ name, password, code }) {
  const W = 1080;
  const H = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  const face = new Image();
  face.src = gully;
  await Promise.all([face.decode(), document.fonts.load('700 60px Fredoka'), document.fonts.load('600 60px Fredoka')]).catch(() => {});

  c.fillStyle = '#161926';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#B8F26A';
  c.beginPath();
  c.roundRect(40, 40, W - 80, 330, 56);
  c.fill();
  c.fillStyle = '#182606';
  c.textBaseline = 'middle';
  c.font = '700 96px Fredoka, sans-serif';
  c.fillText('Gully Maths', 96, 170);
  c.font = '600 54px Fredoka, sans-serif';
  c.fillText('My login card', 96, 270);
  if (face.naturalWidth) c.drawImage(face, 720, 62, 300, 300);

  const row = (label, value, y) => {
    c.fillStyle = '#202538';
    c.beginPath();
    c.roundRect(40, y, W - 80, 236, 44);
    c.fill();
    c.fillStyle = '#CFD6EB';
    c.font = '600 44px Fredoka, sans-serif';
    c.fillText(label, 96, y + 66);
    c.fillStyle = '#F8F9FF';
    let size = 78;
    // A plain typeface, so l, 1, O and 0 cannot be mixed up.
    do c.font = `700 ${size}px ui-monospace, "Roboto Mono", Consolas, monospace`;
    while (c.measureText(value).width > W - 190 && (size -= 4) > 20);
    c.fillText(value, 96, y + 156);
  };
  row('Player name', name, 410);
  row('Password', password, 676);
  row('Recovery code, if you forget the password', code, 942);

  c.textAlign = 'center';
  c.fillStyle = '#FDE047';
  c.font = '600 46px Fredoka, sans-serif';
  c.fillText('Keep this private. Show it only to your family.', W / 2, 1244);
  c.fillStyle = '#CFD6EB';
  c.font = '600 38px Fredoka, sans-serif';
  c.fillText(window.location.host, W / 2, 1320);

  const blob = await new Promise((done) => { canvas.toBlob(done, 'image/png'); });
  return URL.createObjectURL(blob);
}
