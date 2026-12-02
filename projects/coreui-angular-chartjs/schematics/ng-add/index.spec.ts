import { HostTree, SchematicContext, TaskConfigurationGenerator } from '@angular-devkit/schematics';
import { UnitTestTree } from '@angular-devkit/schematics/testing';
import { describe, expect, it } from 'vitest';
import * as pkgJson from '../../package.json';
import collection from '../collection.json';
import { ngAdd } from './index';
import { PackageJson } from './package-config';

const pkg = pkgJson as unknown as PackageJson;

async function runNgAdd(packageJson?: object | string, logs: string[] = []) {
  const tree = new UnitTestTree(new HostTree());
  if (packageJson) {
    tree.create('package.json', typeof packageJson === 'string' ? packageJson : JSON.stringify(packageJson));
  }
  const tasks: string[] = [];
  const context = {
    logger: { info: (message: string) => logs.push(message) },
    addTask: (task: TaskConfigurationGenerator) => tasks.push(task.toConfiguration().name)
  };
  await ngAdd()(tree, context as unknown as SchematicContext);
  return { ...JSON.parse(tree.readContent('package.json')), logs, tasks };
}

describe('ng-add', () => {
  it('registers the exported ngAdd factory', async () => {
    const [path, name] = collection.schematics['ng-add'].factory.split('#');
    const factoryModule = await import(/* @vite-ignore */ new URL(`../${path}.ts`, import.meta.url).href);
    expect(factoryModule[name]).toBe(ngAdd);
  });

  it('throws when the project has no package.json', async () => {
    await expect(runNgAdd()).rejects.toThrow('@angular/core version not found');
  });

  it('throws before logging a version when no dependency section has @angular/core', async () => {
    const logs: string[] = [];
    await expect(runNgAdd({ dependencies: { rxjs: '~7.8.0' } }, logs)).rejects.toThrow(
      '@angular/core version not found'
    );
    expect(logs.filter((message) => message.startsWith('@angular/core version'))).toEqual([]);
  });

  it('adds the library and its dependencies at the versions the library declares', async () => {
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toStrictEqual({
      '@angular/core': '^22.1.0',
      '@coreui/chartjs': pkg.peerDependencies['@coreui/chartjs'],
      'chart.js': pkg.peerDependencies['chart.js'],
      'lodash-es': pkg.dependencies['lodash-es'],
      [pkg.name]: `~${pkg.version}`
    });
  });

  it('reads the @angular/core version from devDependencies', async () => {
    const { dependencies, devDependencies } = await runNgAdd({ devDependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toStrictEqual({
      '@coreui/chartjs': pkg.peerDependencies['@coreui/chartjs'],
      'chart.js': pkg.peerDependencies['chart.js'],
      'lodash-es': pkg.dependencies['lodash-es'],
      [pkg.name]: `~${pkg.version}`
    });
    expect(devDependencies).toEqual({ '@angular/core': '^22.1.0' });
  });

  it('throws when @angular/core is only in peerDependencies', async () => {
    await expect(runNgAdd({ peerDependencies: { '@angular/core': '^22.1.0' } })).rejects.toThrow(
      '@angular/core version not found'
    );
  });

  it('replaces older versions of the library and its dependencies', async () => {
    const { dependencies } = await runNgAdd({
      dependencies: {
        '@angular/core': '^22.1.0',
        '@coreui/chartjs': '^3.0.0',
        'chart.js': '^3.0.0',
        'lodash-es': '^4.0.0',
        [pkg.name]: '~4.0.0'
      }
    });
    expect(dependencies).toMatchObject({
      '@coreui/chartjs': pkg.peerDependencies['@coreui/chartjs'],
      'chart.js': pkg.peerDependencies['chart.js'],
      'lodash-es': pkg.dependencies['lodash-es'],
      [pkg.name]: `~${pkg.version}`
    });
  });

  it('updates the library and its dependencies in the section that already lists them', async () => {
    const { dependencies, devDependencies } = await runNgAdd({
      dependencies: { '@angular/core': '^22.1.0' },
      devDependencies: { 'chart.js': '^3.0.0', [pkg.name]: '~4.0.0' }
    });
    expect(devDependencies).toEqual({ 'chart.js': pkg.peerDependencies['chart.js'], [pkg.name]: `~${pkg.version}` });
    expect(Object.keys(dependencies).filter((name) => name in devDependencies)).toEqual([]);
  });

  it('reads a package.json saved with a byte order mark', async () => {
    const { dependencies } = await runNgAdd(
      `\uFEFF${JSON.stringify({ dependencies: { '@angular/core': '^22.1.0' } })}`
    );
    expect(dependencies['chart.js']).toBe(pkg.peerDependencies['chart.js']);
  });

  it('schedules a package install', async () => {
    const { tasks } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(tasks).toEqual(['node-package']);
  });
});
