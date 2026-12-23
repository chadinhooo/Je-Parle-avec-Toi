/* Le film entier : chaque scène lit le temps global ; les durées sont celles de timeline.json. */
import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { useT } from './elements/Base';
import timeline from './timeline.json';
import { S1 } from './scenes/S1';
import { S2 } from './scenes/S2';
import { S3a, S3b, S3c, S3d, S3e } from './scenes/S3';
import { S4a, S4b, S4c } from './scenes/S4';
import { S5 } from './scenes/S5';
import { C } from './theme';

export const SCENES = { s1: S1, s2: S2, s3a: S3a, s3b: S3b, s3c: S3c, s3d: S3d, s3e: S3e, s4a: S4a, s4b: S4b, s4c: S4c, s5: S5 };
/* s5 s'ouvre en rond sur la chambre : les deux scènes se recouvrent un instant */
const AVANCE: Record<string, number> = { s5: 0.3 }, RESTE: Record<string, number> = { s4c: 0.6 };

export const Film: React.FC<{ narration: boolean; muet: boolean }> = ({ narration, muet }) => {
  const t = useT() + 1e-6; return <AbsoluteFill style={{ background: C.encre }}>
    {Object.entries(SCENES).map(([k, Scene]) => { const [a, b] = (timeline.scenes as unknown as Record<string, [number, number]>)[k]; return t >= a - (AVANCE[k] || 0) && t < b + (RESTE[k] || 0) ? <AbsoluteFill key={k}><Scene /></AbsoluteFill> : null; })}
    {!muet && <Audio src={staticFile(narration ? 'audio/mix.flac' : 'audio/mix-sans-voix-off.flac')} />}</AbsoluteFill>;
};
