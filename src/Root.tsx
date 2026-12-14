import {Composition} from 'remotion';
import {Uji, TOTAL} from './Uji';
export const Root = () => (<>
  <Composition id="Video" component={Uji} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Preview" component={Uji} durationInFrames={TOTAL} fps={30} width={540} height={960} />
</>);
