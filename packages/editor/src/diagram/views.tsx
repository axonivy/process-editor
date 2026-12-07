/** @jsx svg */
import {
  angleOfPoint,
  Bounds,
  Dimension,
  EdgePadding,
  GEdge,
  GEdgeView,
  GResizeHandle,
  GResizeHandleView,
  hasArgs,
  type IntersectingRoutedPoint,
  type IView,
  type IViewArgs,
  Point,
  PolylineEdgeViewWithGapsOnIntersections,
  type RenderingContext,
  SEdgeImpl,
  setAttr,
  svg,
  toDegrees
} from '@eclipse-glsp/client';
import { injectable } from 'inversify';
import { h, type VNode } from 'snabbdom';
import { Edge, MULTILINE_LABEL_LINE_HEIGHT, MulitlineEditLabel } from './model';

import { isLaneResizable, type LaneResizable } from '../lanes/model';
import { ActivityTypes } from './view-types';

@injectable()
export class ForeignLabelView implements IView {
  render(model: MulitlineEditLabel, context: RenderingContext): VNode {
    const labelBounds = model.labelBounds;
    const lines = model.text.split(/\r\n?|\n/u);
    const lineBreakContents = lines.flatMap((line, index) => {
      return index < lines.length - 1 ? [line, h('br')] : [line];
    });
    const foreignObjectContents = h(
      'div',
      {
        style: {
          lineHeight: `${MULTILINE_LABEL_LINE_HEIGHT}px`
        }
      },
      lineBreakContents
    );
    return (
      <g>
        <foreignObject
          requiredFeatures='http://www.w3.org/TR/SVG11/feature#Extensibility'
          height={labelBounds.height}
          width={labelBounds.width}
          x={labelBounds.x}
          y={labelBounds.y}
          z={10}
          class-sprotty-label
          class-node-child-label={model.parent.type.startsWith(ActivityTypes.DEFAULT)}
        >
          {foreignObjectContents}
        </foreignObject>
        {context.renderChildren(model)}
      </g>
    );
  }
}

@injectable()
export class WorkflowEdgeView extends PolylineEdgeViewWithGapsOnIntersections {
  protected override renderLine(edge: Edge, segments: Point[], context: RenderingContext): VNode {
    const line = super.renderLine(edge, segments, context, undefined);
    if (line.data) {
      line.data.style = { stroke: edge.color };
    }
    return line;
  }

  protected override renderAdditionals(edge: Edge, segments: Point[], context: RenderingContext): VNode[] {
    const additionals = super.renderAdditionals(edge, segments, context);
    const edgePadding = this.edgePadding(edge);
    const edgePaddingNode = edgePadding ? [this.renderMouseHandle(segments, edgePadding)] : [];
    additionals.push(...edgePaddingNode);

    const p1 = segments.at(-2);
    const p2 = segments.at(-1);
    if (p1 && p2) {
      const arrow = (
        <path
          class-sprotty-edge
          class-arrow
          d='M 0,0.3 L 6,-3.5 M 0,-0.3 L 6,3.5'
          transform={`rotate(${toDegrees(angleOfPoint({ x: p1.x - p2.x, y: p1.y - p2.y }))} ${p2.x} ${p2.y}) translate(${p2.x} ${p2.y})`}
          style={{ stroke: edge.color, fill: edge.color }}
        />
      );
      additionals.push(arrow);
    }
    return additionals;
  }

  private edgePadding(edge: Edge) {
    if (edge.args) {
      return EdgePadding.from(edge);
    }
    return undefined;
  }

  protected renderMouseHandle(segments: Point[], padding: number): VNode {
    return (
      <path
        class-mouse-handle
        d={this.createPathForSegments([...segments])}
        style={{ strokeWidth: `${padding * 2}px`, stroke: 'transparent', strokeDasharray: 'none', strokeDashoffset: '0' }}
      />
    );
  }

  protected createPathForSegments(segments: Point[]) {
    const firstPoint = segments.shift();
    if (!firstPoint) {
      return '';
    }
    let path = `M ${firstPoint.x},${firstPoint.y}`;
    for (const p of segments) {
      path += ` L ${p.x},${p.y}`;
    }
    return path;
  }

  protected override intersectionPath(
    edge: SEdgeImpl,
    segments: Point[],
    intersectingPoint: IntersectingRoutedPoint,
    args?: IViewArgs
  ): string {
    try {
      return super.intersectionPath(edge, segments, intersectingPoint, args);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (ex) {
      // ingnore exception which can occur if one point of the segmet is NaN
      return '';
    }
  }
}

@injectable()
export class AssociationEdgeView extends GEdgeView {
  protected override renderLine(edge: Edge, segments: Point[], context: RenderingContext): VNode {
    const line = super.renderLine(edge, segments, context);
    if (line.data) {
      line.data.style = { stroke: edge.color };
    }
    return line;
  }

  protected override renderAdditionals(edge: GEdge, segments: Point[]): VNode[] {
    // for additional padding we draw another transparent path with larger stroke width
    if (hasArgs(edge) && edge.args) {
      const edgePadding = EdgePadding.from(edge);
      return edgePadding ? [this.renderMouseHandle(segments, edgePadding)] : [];
    }
    return [];
  }
}

@injectable()
export class IvyResizeHandleView extends GResizeHandleView {
  override render(handle: GResizeHandle, context: RenderingContext): VNode | undefined {
    if (context.targetKind === 'hidden') {
      return undefined;
    }
    const element = handle.parent;
    if (!isLaneResizable(element)) {
      return super.render(handle, context);
    }

    const position = this.getLaneHandlePosition(handle, element);
    if (position !== undefined) {
      return this.renderLaneResizeHandle(handle, position);
    }
    return <g />;
  }

  protected renderLaneResizeHandle(handle: GResizeHandle, position: Point) {
    const width = handle.parent.bounds.width;
    const node = (
      <svg class-lane-resize-handle class-mouseover={handle.hoverFeedback} x={0} y={position.y - 10} width={width} height={20}>
        <rect x={0} y={0} height={20} width={width} class-lane-resize-mouse-handle />
        <line x1={width / 2 - 20} y1={10} x2={width / 2 + 20} y2={10} />
      </svg>
    );
    setAttr(node, 'data-kind', handle.location);
    return node;
  }

  protected getLaneHandlePosition(handle: GResizeHandle, element: LaneResizable): Point | undefined {
    if (handle.isNResize()) {
      return { x: Dimension.center(element.bounds).x, y: 5 };
    } else if (handle.isSResize()) {
      return { x: Dimension.center(element.bounds).x, y: Bounds.dimension(element.bounds).height - 5 };
    }
    return super.getPosition(handle);
  }
}
