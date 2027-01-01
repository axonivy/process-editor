import { createFeatureSet, FitToScreenAction } from '@eclipse-glsp/client';
import { SGraphImpl, defaultViewerOptions, viewportFeature } from 'sprotty';
import { describe, expect, test, vi } from 'vitest';
import { ActivityNode, Edge, MulitlineEditLabel } from '../../diagram/model';
import { IvyFitToScreenCommand, moveIntoViewport } from './viewport-commands';

class TestLabel extends MulitlineEditLabel {
  override get labelBounds() {
    return { x: -this.bounds.width / 2, y: 0, width: this.bounds.width, height: this.bounds.height };
  }
}

class TestFitToScreenCommand extends IvyFitToScreenCommand {
  constructor(action: FitToScreenAction) {
    super(action);
    this.viewerOptions = defaultViewerOptions();
  }

  fit(root: SGraphImpl) {
    this.initialize(root);
    return this.newViewport;
  }

  get isAnimated() {
    return this.animate;
  }
}

function addNode(root: SGraphImpl, id: string, x: number, selected = false) {
  const node = new ActivityNode();
  node.id = id;
  node.type = 'activity';
  node.position = { x, y: 100 };
  node.size = { width: 40, height: 40 };
  node.features = createFeatureSet(ActivityNode.DEFAULT_FEATURES);
  node.selected = selected;
  root.add(node);
  return node;
}

function addLabel(parent: ActivityNode | Edge, id: string, width: number) {
  const label = new TestLabel();
  label.id = id;
  label.type = 'label';
  label.text = 'label';
  label.position = { x: 0, y: 0 };
  label.bounds = { x: 0, y: 0, width, height: 20 };
  parent.add(label);
  return label;
}

function viewportRoot() {
  const root = new SGraphImpl();
  root.features = createFeatureSet([...SGraphImpl.DEFAULT_FEATURES, viewportFeature]);
  root.canvasBounds = { x: 0, y: 0, width: 500, height: 300 };
  root.scroll = { x: 0, y: 0 };
  root.zoom = 1;
  return root;
}

describe('IvyFitToScreenCommand', () => {
  test.each([
    { prefersReducedMotion: true, animate: true, expected: false },
    { prefersReducedMotion: false, animate: true, expected: true },
    { prefersReducedMotion: true, animate: false, expected: false }
  ])('sets viewport animation to $expected when reducedMotion=$prefersReducedMotion and animate=$animate', ({ prefersReducedMotion, animate, expected }) => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    Object.defineProperty(mediaQuery, 'matches', { value: prefersReducedMotion });
    const matchMedia = vi.spyOn(window, 'matchMedia').mockReturnValue(mediaQuery);
    try {
      const command = new TestFitToScreenCommand(FitToScreenAction.create([], { animate }));

      expect(command.isAnimated).toBe(expected);
    } finally {
      matchMedia.mockRestore();
    }
  });

  test('includes multiline label bounds when fitting all elements', () => {
    const root = viewportRoot();
    const node = addNode(root, 'node', 100);
    addLabel(node, 'label', 700);

    const viewport = new TestFitToScreenCommand(FitToScreenAction.create([])).fit(root);

    expect(viewport?.zoom).toBeLessThan(1);
  });

  test('includes selected element labels without including unrelated labels', () => {
    const root = viewportRoot();
    const selectedNode = addNode(root, 'selected-node', 100);
    addLabel(selectedNode, 'selected-label', 100);
    const unrelatedNode = addNode(root, 'unrelated-node', 300);
    addLabel(unrelatedNode, 'unrelated-label', 1000);

    const viewport = new TestFitToScreenCommand(FitToScreenAction.create(['selected-node'])).fit(root);

    expect(viewport?.zoom).toBeGreaterThan(1);
  });

  test.each([
    { route: 'without waypoints', waypoints: [] },
    { route: 'with a waypoint', waypoints: [{ x: 250, y: 120 }] }
  ])('fits a connection label $route independently of the current viewport', ({ waypoints }) => {
    const root = viewportRoot();
    const source = addNode(root, 'source', 100);
    const target = addNode(root, 'target', 300);
    const edge = new Edge();
    edge.id = 'edge';
    edge.sourceId = source.id;
    edge.targetId = target.id;
    edge.routingPoints = waypoints;
    root.add(edge);
    const label = addLabel(edge, 'edge-label', 200);
    label.position = { x: 400, y: 100 };

    const fit = () => new TestFitToScreenCommand(FitToScreenAction.create([], { padding: 10 })).fit(root);
    const viewport = fit();
    // The content spans x = 100 (source) to x = 500 (label's right edge).
    expect(viewport?.zoom).toBeCloseTo(500 / 420);
    expect(viewport?.scroll.x).toBeCloseTo(90);

    root.scroll = { x: 35, y: -60 };
    root.zoom = 2;
    expect(fit()).toEqual(viewport);
  });
});

describe('MoveIntoViewportCommand', () => {
  const viewPort = { x: 0, y: 0, width: 500, height: 500 };
  const zoom = 1;

  test('inside viewport', () => {
    const currentScrollPos = { x: 0, y: 0 };
    const elementPos = { x: 50, y: 50 };
    const result = moveIntoViewport(viewPort, currentScrollPos, elementPos, zoom);
    expect(result.scroll).to.be.deep.equals({ x: 0, y: 0 });
  });

  test('element right outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: 550, y: 50 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: 300, y: 0 });

    const scrollOutside = moveIntoViewport(viewPort, { x: -600, y: 0 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: -200, y: 0 });
  });

  test('element bottom outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: 50, y: 550 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: 0, y: 300 });

    const scrollOutside = moveIntoViewport(viewPort, { x: 0, y: -600 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: 0, y: -200 });
  });

  test('element bottom and right outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: 550, y: 550 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: 300, y: 300 });

    const scrollOutside = moveIntoViewport(viewPort, { x: -600, y: -600 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: -200, y: -200 });
  });

  test('element left outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: -50, y: 50 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: -300, y: 0 });

    const scrollOutside = moveIntoViewport(viewPort, { x: 600, y: 0 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: -200, y: 0 });
  });

  test('element top outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: 50, y: -50 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: 0, y: -300 });

    const scrollOutside = moveIntoViewport(viewPort, { x: 0, y: 600 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: 0, y: -200 });
  });

  test('element right bottom outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: 550, y: 550 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: 300, y: 300 });

    const scrollOutside = moveIntoViewport(viewPort, { x: -600, y: -600 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: -200, y: -200 });
  });

  test('element left top outside viewport', () => {
    const elementOutside = moveIntoViewport(viewPort, { x: 0, y: 0 }, { x: -50, y: -50 }, zoom);
    expect(elementOutside.scroll).to.be.deep.equals({ x: -300, y: -300 });

    const scrollOutside = moveIntoViewport(viewPort, { x: 600, y: 600 }, { x: 50, y: 50 }, zoom);
    expect(scrollOutside.scroll).to.be.deep.equals({ x: -200, y: -200 });
  });
});
