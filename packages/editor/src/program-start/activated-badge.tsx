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
      <path class-activated-badge-icon d={`M ${width - 3.5} 0 L ${width - 1} 2.5 L ${width + 4} -3`} />
    </g>
  );
}
