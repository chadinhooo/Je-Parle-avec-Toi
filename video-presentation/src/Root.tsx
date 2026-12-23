import React from 'react';
import { Composition, Folder } from 'remotion';
import { Film, SCENES } from './Film';

const F = [['169', 1920, 1080], ['916', 1080, 1920]] as const, D = 90 * 30;
/* film-169 et film-916 : le film. Dossier « scenes » : une scène à la fois, sans le son, pour travailler dessus. */
export const Root: React.FC = () => <>
  {F.map(([n, width, height]) => <Composition key={n} id={`film-${n}`} component={Film} durationInFrames={D} fps={30} width={width} height={height} defaultProps={{ narration: true, muet: false }} />)}
  <Folder name="scenes">{F.map(([n, width, height]) => Object.entries(SCENES).map(([k, c]) => <Composition key={k + n} id={`${k}-${n}`} component={c} durationInFrames={D} fps={30} width={width} height={height} />))}</Folder></>;
