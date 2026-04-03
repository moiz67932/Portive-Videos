import React from 'react';
import { Composition } from 'remotion';
import { PortiveProductDemo } from './PortiveDemo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PortiveProductDemo"
        component={PortiveProductDemo}
        durationInFrames={576}
        fps={24}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
    </>
  );
};
