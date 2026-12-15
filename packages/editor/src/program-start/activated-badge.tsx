/** @jsx svg */
import { svg } from '@eclipse-glsp/client';
import type { VNode } from 'snabbdom';
import { ProgramStartActivatedFeedbackCommand } from './feedback-action';
import type { EventNode } from '../diagram/model';
import { EventStartTypes } from '../diagram/view-types';

export function createProgramStartActivatedBadge(node: EventNode, width: number): VNode | undefined {
  if (
    node.type !== EventStartTypes.START_PROGRAM ||
    !node.cssClasses?.includes(ProgramStartActivatedFeedbackCommand.CSS_CLASS) ||
    node.executionCount
  ) {
    return;
  }
  return (
    <g>
      <rect class-activated-badge rx='7' ry='7' x={width - 11} y={-7} width={22} height={14} />
      <circle class-activated-badge-icon cx={width} cy={0} r={4} />
      <path class-activated-badge-icon d={`M ${width} -2 V 0 L ${width + 2} 1.5`} />
    </g>
  );
}
