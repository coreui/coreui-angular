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

  it('adds the library and the Angular packages it needs at the @angular/core version of the project', async () => {
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toStrictEqual({
      '@angular/common': '^22.1.0',
      '@angular/core': '^22.1.0',
      '@angular/platform-browser': '^22.1.0',
      [pkg.name]: `~${pkg.version}`
    });
  });

  it('reads the @angular/core version from devDependencies', async () => {
    const { dependencies, devDependencies } = await runNgAdd({ devDependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toStrictEqual({
      '@angular/common': '^22.1.0',
      '@angular/platform-browser': '^22.1.0',
      [pkg.name]: `~${pkg.version}`
    });
    expect(devDependencies).toEqual({ '@angular/core': '^22.1.0' });
  });

  it('throws when @angular/core is only in peerDependencies', async () => {
    await expect(runNgAdd({ peerDependencies: { '@angular/core': '^22.1.0' } })).rejects.toThrow(
      '@angular/core version not found'
    );
  });

  it('keeps the Angular packages the project already has', async () => {
    const angularPackages = { '@angular/common': '~22.0.3', '@angular/platform-browser': '~22.0.5' };
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0', ...angularPackages } });
    expect(dependencies).toMatchObject(angularPackages);
  });

  it('leaves the Angular packages from devDependencies out of dependencies', async () => {
    const devDependencies = { '@angular/common': '~22.0.3', '@angular/platform-browser': '~22.0.5' };
    const result = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' }, devDependencies });
    expect(Object.keys(result.dependencies).filter((name) => name in devDependencies)).toEqual([]);
    expect(result.devDependencies).toEqual(devDependencies);
  });

  it('adds the Angular packages the project lists only in peerDependencies', async () => {
    const { dependencies } = await runNgAdd({
      dependencies: { '@angular/core': '^22.1.0' },
      peerDependencies: { '@angular/platform-browser': '^22.0.0' }
    });
    expect(dependencies['@angular/platform-browser']).toBe('^22.1.0');
  });

  it('logs only the dependencies it writes', async () => {
    const { logs } = await runNgAdd({
      dependencies: { '@angular/core': '^22.1.0', '@angular/platform-browser': '~22.0.5' }
    });
    expect(logs.filter((message: string) => message.startsWith('Added dependency: '))).toEqual([
      'Added dependency: @angular/common@^22.1.0'
    ]);
  });

  it('replaces an older version of the library', async () => {
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0', [pkg.name]: '~4.0.0' } });
    expect(dependencies[pkg.name]).toBe(`~${pkg.version}`);
  });

  it('updates the library in the section that already lists it', async () => {
    const { dependencies, devDependencies } = await runNgAdd({
      dependencies: { '@angular/core': '^22.1.0' },
      devDependencies: { [pkg.name]: '~4.0.0' }
    });
    expect(devDependencies).toEqual({ [pkg.name]: `~${pkg.version}` });
    expect(dependencies).not.toHaveProperty([pkg.name]);
  });

  it('reads a package.json saved with a byte order mark', async () => {
    const { dependencies } = await runNgAdd(
      `\uFEFF${JSON.stringify({ dependencies: { '@angular/core': '^22.1.0' } })}`
    );
    expect(dependencies['@angular/common']).toBe('^22.1.0');
  });

  it('schedules a package install', async () => {
    const { tasks } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(tasks).toEqual(['node-package']);
  });
});
