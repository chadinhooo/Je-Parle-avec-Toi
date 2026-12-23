/* Fabrique les vidéos finales dans out/ :
     npm run rendu            les deux formats
     npm run rendu -- 169     seulement 16:9 (ou 916 pour le vertical)
     npm run rendu -- essai   en demi-taille, plus rapide, pour vérifier
     npm run rendu -- sans-voix   sans la voix off, pour en poser une autre
   CHROME=/chemin/vers/chrome : navigateur à utiliser (sinon Remotion télécharge le sien). */
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), a = (x) => args.includes(x), CHROME = process.env.CHROME || undefined;
const essai = a('essai'), sans = a('sans-voix'), formats = [['169', '16x9'], ['916', '9x16']].filter(([f]) => !(a('169') || a('916')) || a(f)), plage = args.find((x) => /^[\d.]+-[\d.]+$/.test(x))?.split('-').map((x) => Math.round(+x * 30));
fs.mkdirSync(path.join(R, 'out'), { recursive: true });
const serveUrl = process.env.PAQUET || await bundle({ entryPoint: path.join(R, 'src/index.ts'), publicDir: path.join(R, 'public') });
for (const [f, nom] of formats) {
  const inputProps = { narration: !sans, muet: false }, o = { serveUrl, inputProps, browserExecutable: CHROME, logLevel: 'error' }, composition = await selectComposition({ ...o, id: `film-${f}` }), t0 = Date.now(); let der = -1;
  const sortie = path.join(R, 'out', `${process.env.NOM || 'je-parle-avec-toi'}-${nom}${sans ? '-sans-voix' : ''}${essai ? '-essai' : ''}.mp4`);
  await renderMedia({ ...o, composition, outputLocation: sortie, codec: 'h264', audioCodec: 'aac', audioBitrate: '320k', enforceAudioTrack: true, pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: essai ? 85 : 97, crf: essai ? 24 : +(process.env.CRF || 19), x264Preset: essai ? 'veryfast' : 'slow', ffmpegOverride: ({ args }) => essai || !args.includes('libx264') ? args : [...args.slice(0, -1), ...(process.env.X264 || '-tune grain').split(' '), args.at(-1)], scale: essai ? 0.5 : 1, frameRange: plage ? [plage[0], plage[1] - 1] : null, concurrency: +(process.env.TRAVAIL || 0) || null, timeoutInMilliseconds: 90000,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== der) { der = p; console.log(`${nom} ${p * 10} % (${Math.round((Date.now() - t0) / 1000)} s)`); } } });
  console.log(sortie);
}
if (!process.env.PAQUET) fs.rmSync(serveUrl, { recursive: true, force: true });
