import type { MacroEditor, ScriptArea } from '../../page-objects/inscription/code-editor';
import type { Part } from '../../page-objects/inscription/part';
import type { Section } from '../../page-objects/inscription/section';
import { NewPartTest, PartObject } from './part-tester';

abstract class Configuration extends PartObject {
  section: Section;

  constructor(part: Part) {
    super(part);
    this.section = part.section('Configuration');
  }
}

class FilePickupStartEventBean extends Configuration {
  path: MacroEditor;
  processAttribut: MacroEditor;

  constructor(part: Part) {
    super(part);
    this.path = this.section.macroInput('Path of directory to scan');
    this.processAttribut = this.section.macroInput('Process attribute to store the file in');
  }

  async fill() {
    await this.path.fill('/test/hello');
    await this.processAttribut.fill('testhello');
  }

  async assertFill() {
    await this.path.expectValue('/test/hello');
    await this.processAttribut.expectValue('testhello');
  }

  async clear() {
    await this.path.clear();
    await this.processAttribut.clear();
  }

  async assertClear() {
    await this.path.expectEmpty();
    await this.processAttribut.expectEmpty();
  }
}

class TimerBean extends Configuration {
  time: ScriptArea;

  constructor(part: Part) {
    super(part);
    this.time = this.section.scriptInput();
  }

  override async fill() {
    await this.time.fill('10');
  }

  override async assertFill() {
    await this.time.expectValue('10');
  }

  override async clear() {
    await this.time.clear();
  }

  override async assertClear() {
    await this.time.expectEmpty();
  }
}

class FileIntermediateEventBean extends Configuration {
  path: MacroEditor;
  eventId: MacroEditor;

  constructor(part: Part) {
    super(part);
    this.path = this.section.macroInput('Path of directory to scan');
    this.eventId = this.section.macroInput('Name of key that holds the event identifier');
  }

  override async fill() {
    await this.path.fill('/test/hello');
    await this.eventId.fill('testhello');
  }

  override async assertFill() {
    await this.path.expectValue('/test/hello');
    await this.eventId.expectValue('testhello');
  }

  override async clear() {
    await this.path.clear();
    await this.eventId.clear();
  }

  override async assertClear() {
    await this.path.expectEmpty();
    await this.eventId.expectEmpty();
  }
}

export const ConfigFilePickupStartEventBeanTest = new NewPartTest('Configuration', (part: Part) => new FilePickupStartEventBean(part));
export const ConfigTimerBeanTest = new NewPartTest('Configuration', (part: Part) => new TimerBean(part));
export const ConfigFileIntermediateEventBeanTest = new NewPartTest('Configuration', (part: Part) => new FileIntermediateEventBean(part));
