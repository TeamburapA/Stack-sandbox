import { BaseEdge, getBezierPath, type EdgeProps } from '@xyflow/react';
import { useSimContext } from './SimContext';

const PER_DOT = 10;
const MAX_DOTS = 30;
const MAX_RED = 12;
const TRAVEL_S = 1.4;

/** An edge with dots travelling along it: ~1 dot per 10 requests/second. */
export function FlowEdge(props: EdgeProps) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, selected } = props;
  const { snapshot } = useSimContext();
  const [path] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  const rps = snapshot.edgeRps[id] ?? 0;
  const failRps = snapshot.edgeFailRps[id] ?? 0;
  const dots = rps > 0 ? Math.min(MAX_DOTS, Math.ceil(rps / PER_DOT)) : 0;
  const red = failRps > 0 ? Math.min(MAX_RED, Math.ceil(failRps / PER_DOT)) : 0;

  return (
    <>
      <BaseEdge id={id} path={path} className={selected ? 'flow-edge selected' : 'flow-edge'} />
      {Array.from({ length: dots }, (_, i) => (
        <circle key={`d${i}`} r={3.5} className="flow-dot">
          <animateMotion dur={`${TRAVEL_S}s`} repeatCount="indefinite" begin={`${(i / dots) * TRAVEL_S}s`} path={path} />
        </circle>
      ))}
      {Array.from({ length: red }, (_, i) => (
        <circle key={`r${i}`} r={4} className="flow-dot flow-dot-fail">
          <animateMotion
            dur={`${TRAVEL_S}s`}
            repeatCount="indefinite"
            begin={`${(i / red) * TRAVEL_S + TRAVEL_S / (2 * red)}s`}
            path={path}
          />
        </circle>
      ))}
    </>
  );
}
