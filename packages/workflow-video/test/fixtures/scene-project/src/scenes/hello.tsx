import {makeScene2D, Rect} from '@motion-canvas/2d';
import {createRef, waitFor} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const box = createRef<Rect>();
  view.add(<Rect ref={box} width={320} height={320} fill={'#7c5cff'} radius={24} />);
  yield* box().rotation(90, 1);
  yield* waitFor(0.5);
});
